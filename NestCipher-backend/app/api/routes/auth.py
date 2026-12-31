import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Session as DbSession
from app.schemas.auth import (
    UserRegisterRequest,
    UserLoginRequest,
    UserResponse,
    TokenResponse,
    MessageResponse,
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    hash_token,
)
from app.api.deps import get_current_user, security_scheme
from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter()


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
def register_user(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists",
        )

    new_user = User(
        id=uuid.uuid4(),
        email=payload.email.lower(),
        name=payload.name.strip(),
        password_hash=hash_password(payload.password),
        status="active",
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="User login and session creation",
)
def login_user(payload: UserLoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not active",
        )

    # Generate JWT token
    token, expires_at = create_access_token(data={"sub": str(user.id), "email": user.email})

    # Record active session in the database
    t_hash = hash_token(token)
    session_record = DbSession(
        id=uuid.uuid4(),
        user_id=user.id,
        token_hash=t_hash,
        expires_at=expires_at,
    )
    db.add(session_record)
    db.commit()

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_at=expires_at,
        user=user,
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current user profile",
)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Log out and invalidate session",
)
def logout_user(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if credentials:
        t_hash = hash_token(credentials.credentials)
        db.query(DbSession).filter(
            DbSession.user_id == current_user.id,
            DbSession.token_hash == t_hash
        ).delete()
        db.commit()

    return MessageResponse(message="Successfully logged out")


@router.post(
    "/demo-login",
    response_model=TokenResponse,
    summary="Demo security key login",
)
def demo_login(db: Session = Depends(get_db)):
    demo_email = "demo@nestcipher.internal"
    user = db.query(User).filter(User.email == demo_email).first()
    if not user:
        user = User(
            id=uuid.uuid4(),
            email=demo_email,
            name="Demo Security Key User",
            password_hash=hash_password("DemoPassword@123"),
            status="active",
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token, expires_at = create_access_token(data={"sub": str(user.id), "email": user.email})
    t_hash = hash_token(token)
    session_record = DbSession(
        id=uuid.uuid4(),
        user_id=user.id,
        token_hash=t_hash,
        expires_at=expires_at,
    )
    db.add(session_record)
    db.commit()

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_at=expires_at,
        user=user,
    )
