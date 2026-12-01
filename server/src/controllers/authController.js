const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { getJwtSecret } = require('../middleware/auth');
const {
  validateUserPayload,
  validateEmail,
  validatePassword,
} = require('../utils/validators');

const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  address: true,
  role: true,
  createdAt: true,
};

function signUserToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

async function register(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateUserPayload(req.body, {
      requireRole: false,
    });

    if (!isValid) {
      return res.status(400).json({
        message: 'Validation failed. Please check the highlighted fields.',
        errors,
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: sanitized.email },
      select: { id: true },
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'An account with this email already exists.',
        errors: { email: 'An account with this email already exists.' },
      });
    }

    const hashedPassword = await bcrypt.hash(sanitized.password, 10);

    const user = await prisma.user.create({
      data: {
        name: sanitized.name,
        email: sanitized.email,
        address: sanitized.address,
        password: hashedPassword,
        role: 'USER',
      },
      select: SAFE_USER_SELECT,
    });

    const token = signUserToken(user);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const errors = {};

    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;

    if (typeof password !== 'string' || password.length === 0) {
      errors.password = 'Password is required.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Please provide a valid email and password.',
        errors,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      createdAt: user.createdAt,
    };

    const token = signUserToken(safeUser);

    return res.json({
      message: 'Logged in successfully.',
      token,
      user: safeUser,
    });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: SAFE_USER_SELECT,
    });

    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }

    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

async function updatePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body || {};
    const errors = {};

    if (typeof currentPassword !== 'string' || currentPassword.length === 0) {
      errors.currentPassword = 'Current password is required.';
    }

    const newPasswordError = validatePassword(newPassword, 'New password');
    if (newPasswordError) {
      errors.newPassword = newPasswordError;
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Validation failed. Please check the password fields.',
        errors,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, password: true },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentValid) {
      return res.status(400).json({
        message: 'Current password is incorrect.',
        errors: { currentPassword: 'Current password is incorrect.' },
      });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        message: 'New password must be different from your current password.',
        errors: {
          newPassword: 'New password must be different from your current password.',
        },
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword },
    });

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  me,
  updatePassword,
};
