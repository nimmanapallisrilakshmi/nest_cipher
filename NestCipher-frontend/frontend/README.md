# 📱 Secure Image Vault - React Native + TypeScript Application

A privacy-focused mobile application migrated from web HTML/CSS/JS to **React Native** with **TypeScript**, **React Navigation**, **Zustand**, and **StyleSheet** design tokens.

---

## 📂 Project Architecture

```
cipher/
├── package.json
├── tsconfig.json
├── App.tsx
├── README.md
├── src/
│   ├── assets/              # App images, icons, and custom fonts
│   ├── components/
│   │   ├── common/          # Reusable UI controls (Button, Input, Card, Modal, Header, Toast, Loading)
│   │   └── vault/           # Domain components (CarrierCard, ActivityRow, DropZone)
│   ├── hooks/               # Custom hooks
│   ├── navigation/          # React Navigation setup (AppNavigator, AuthNavigator, MainTabNavigator)
│   ├── screens/
│   │   ├── auth/            # LoginScreen & SignupScreen
│   │   └── dashboard/       # DashboardScreen, ProtectFileScreen, ScanRecoverScreen, etc.
│   ├── services/            # Centralized API (api.ts), Storage (storageService.ts), Auth (authService.ts)
│   ├── store/               # Zustand state stores (useAuthStore.ts, useVaultStore.ts)
│   ├── theme/               # Colors, Spacing, Typography design system tokens
│   ├── types/               # TypeScript interfaces & types
│   └── utils/               # Formatting, constants, validation helpers
```

---

## 🔁 Migration Map: Web → React Native

| Original File / Feature | React Native Component / Module | Technology Used |
| :--- | :--- | :--- |
| `login.html` | `src/screens/auth/LoginScreen.tsx` | React Native `ScrollView`, `TextInput`, `KeyboardAvoidingView` |
| `signup.html` | `src/screens/auth/SignupScreen.tsx` | Form validation with password strength indicator & terms acknowledgment |
| `index.html` (Dashboard) | `src/screens/dashboard/DashboardScreen.tsx` | Metric cards & FlatList activity log |
| `index.html` (Protect) | `src/screens/dashboard/ProtectFileScreen.tsx` | `DropZone` + `CarrierCard` grid selection |
| `index.html` (Scan/Recover) | `src/screens/dashboard/ScanRecoverScreen.tsx` | `expo-image-picker` & recovery simulation |
| `index.html` (Security Keys) | `src/screens/dashboard/SecurityKeysScreen.tsx` | YubiKey demo state management |
| `css/styles.css` | `src/theme/` (`colors.ts`, `spacing.ts`, `typography.ts`) | React Native `StyleSheet` objects |
| `js/storage.js` | `src/services/storageService.ts` | `@react-native-async-storage/async-storage` |
| `js/auth.js` | `src/services/authService.ts` & `useAuthStore.ts` | Zustand global store + AsyncStorage |
| `js/dashboard.js` | `src/store/useVaultStore.ts` | Zustand store for selected files, carriers, & activity |

---

## 🛠️ Installation & Execution Instructions

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo CLI / Expo Go app

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Locally (Development / Expo)
```bash
# Start Metro bundler
npm start

# Run on Android emulator / device
npm run android

# Run on iOS simulator / device
npm run ios
```

### 3. Build Commands
```bash
# Build Android APK / Bundle
npm run build:android

# Build iOS Bundle
npm run build:ios

# Run TypeScript Type Checker
npm run typecheck
```

---

## ✅ Functionality Verification Checklist

- [x] **Sign In (Login)**: Full email & password validation, visibility toggle, & session restore.
- [x] **Create Account (Signup)**: Full name, work email, password strength meter, confirm matching, & terms check.
- [x] **Sign Out**: Session clearance and redirect to Auth navigator.
- [x] **Dashboard Overview**: Metric counters for protected files, shared summaries, and recoveries.
- [x] **Guided File Protection**: Document picker abstraction (`DropZone`), carrier selection, and protection record creation.
- [x] **Scan & Recover**: Image carrier picker, demo security key verification, & recovery result workflow.
- [x] **Security Keys**: Connect/disconnect demo key and toggle recovery requirement.
- [x] **Activity History**: Saved session logs rendered with `FlatList` and interactive row actions.
- [x] **Toast Notifications**: Floating animated toast alert engine.
- [x] **Responsive Layouts**: Touch target adaptation, safe area padding, and keyboard avoidance.
