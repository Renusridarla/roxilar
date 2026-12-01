const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*(),.?":{}|<>]/;
const VALID_ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

function validateName(name, label = 'Name') {
  if (typeof name !== 'string' || name.trim().length === 0) {
    return `${label} is required.`;
  }
  const trimmed = name.trim();
  if (trimmed.length < 20) {
    return `${label} must be at least 20 characters long (currently ${trimmed.length}).`;
  }
  if (trimmed.length > 60) {
    return `${label} must not exceed 60 characters (currently ${trimmed.length}).`;
  }
  return null;
}

function validateEmail(email) {
  if (typeof email !== 'string' || email.trim().length === 0) {
    return 'Email is required.';
  }
  const trimmed = email.trim();
  if (trimmed.length > 255 || !EMAIL_REGEX.test(trimmed)) {
    return 'Please provide a valid email address.';
  }
  return null;
}

function validateAddress(address) {
  if (typeof address !== 'string' || address.trim().length === 0) {
    return 'Address is required.';
  }
  const trimmed = address.trim();
  if (trimmed.length > 400) {
    return `Address must not exceed 400 characters (currently ${trimmed.length}).`;
  }
  return null;
}

function validatePassword(password, label = 'Password') {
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
  return null;
}

function validateRole(role) {
  if (!role || !VALID_ROLES.includes(role)) {
    return `Role must be one of: ${VALID_ROLES.join(', ')}.`;
  }
  return null;
}

function validateUserPayload(payload, { requireRole = false } = {}) {
  const errors = {};

  const nameError = validateName(payload.name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(payload.email);
  if (emailError) errors.email = emailError;

  const addressError = validateAddress(payload.address);
  if (addressError) errors.address = addressError;

  const passwordError = validatePassword(payload.password);
  if (passwordError) errors.password = passwordError;

  if (requireRole) {
    const roleError = validateRole(payload.role);
    if (roleError) errors.role = roleError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: typeof payload.name === 'string' ? payload.name.trim() : '',
      email: typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '',
      address: typeof payload.address === 'string' ? payload.address.trim() : '',
      password: typeof payload.password === 'string' ? payload.password : '',
      role: payload.role,
    },
  };
}

function validateStorePayload(payload) {
  const errors = {};

  const nameError = validateName(payload.name, 'Store name');
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(payload.email);
  if (emailError) errors.email = emailError;

  const addressError = validateAddress(payload.address);
  if (addressError) errors.address = addressError;

  let parsedOwnerId = null;
  if (payload.ownerId !== undefined && payload.ownerId !== null && payload.ownerId !== '') {
    const num = Number(payload.ownerId);
    if (!Number.isInteger(num) || num <= 0) {
      errors.ownerId = 'Selected store owner is invalid.';
    } else {
      parsedOwnerId = num;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: typeof payload.name === 'string' ? payload.name.trim() : '',
      email: typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '',
      address: typeof payload.address === 'string' ? payload.address.trim() : '',
      ownerId: parsedOwnerId,
    },
  };
}

function validateRatingValue(rating) {
  const num = Number(rating);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return 'Rating must be an integer between 1 and 5.';
  }
  return null;
}

module.exports = {
  VALID_ROLES,
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
  validateRole,
  validateUserPayload,
  validateStorePayload,
  validateRatingValue,
};
