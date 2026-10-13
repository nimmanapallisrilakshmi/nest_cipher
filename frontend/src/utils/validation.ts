export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
}

export function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password)
  );
}

export function getPasswordStrengthText(password: string): string {
  if (!password) {
    return 'Use at least 8 characters, including a letter and a number.';
  }
  if (password.length < 8) {
    return 'Strength: too short';
  }
  if (/[A-Za-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)) {
    return 'Strength: strong';
  }
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) {
    return 'Strength: good';
  }
  return 'Strength: add a letter and a number';
}
