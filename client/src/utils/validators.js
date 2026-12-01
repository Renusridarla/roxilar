const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*(),.?":{}|<>]/;
export const VALID_ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

export function validateName(name, label = 'Name') {
  if (typeof name !== 'string' || name.trim().length === 0) {
    return `${label} is required.`;
  }
  const trimmed = name.trim();
  if (trimmed.length < 20) {
    return `${label} must be at least 20 characters (currently ${trimmed.length}).`;
  }
  if (trimmed.length > 60) {
    return `${label} must not exceed 60 characters (currently ${trimmed.length}).`;
  }
  return '';
}

export function validateEmail(email) {
  if (typeof email !== 'string' || email.trim().length === 0) {
    return 'Email is required.';
  }
  const trimmed = email.trim();
  if (trimmed.length > 255 || !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validateAddress(address) {
  if (typeof address !== 'string' || address.trim().length === 0) {
    return 'Address is required.';
  }
  const trimmed = address.trim();
  if (trimmed.length > 400) {
    return `Address must not exceed 400 characters (currently ${trimmed.length}).`;
  }
  return '';
}

export function validatePassword(password, label = 'Password') {
  if (typeof password !== 'string' || password.length === 0) {
    return `${label} is required.`;
  }
  if (password.length < 8 || password.length > 16) {
    return `${label} must be between 8 and 16 characters.`;
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return `${label} must include at least one uppercase letter (A-Z).`;
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return `${label} must include at least one special character (!@#$%^&*(),.?":{}|<>).`;
  }
  return '';
}

export function validateRole(role) {
  if (!VALID_ROLES.includes(role)) {
    return `Role must be one of: ${VALID_ROLES.join(', ')}.`;
  }
  return '';
}

export function getPasswordChecklist(password = '') {
  return [
    {
      label: '8 to 16 characters',
      met: password.length >= 8 && password.length <= 16,
    },
    {
      label: 'At least one uppercase letter (A-Z)',
      met: UPPERCASE_REGEX.test(password),
    },
    {
      label: 'At least one special character (!@#$%^&*(),.?":{}|<>)',
      met: SPECIAL_CHAR_REGEX.test(password),
    },
  ];
}
