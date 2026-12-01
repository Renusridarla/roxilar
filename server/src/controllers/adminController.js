const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const {
  VALID_ROLES,
  validateUserPayload,
  validateStorePayload,
} = require('../utils/validators');
const { calculateAverageRating, compareValues } = require('../utils/ratingUtils');

async function getDashboardStats(req, res, next) {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    return res.json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (err) {
    return next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateUserPayload(req.body, {
      requireRole: true,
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
        role: sanitized.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: 'User created successfully.',
      user,
    });
  } catch (err) {
    return next(err);
  }
}

async function getUsers(req, res, next) {
  try {
    const {
      name = '',
      email = '',
      address = '',
      role = '',
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;

    const where = {};
    if (name.trim()) {
      where.name = { contains: name.trim(), mode: 'insensitive' };
    }
    if (email.trim()) {
      where.email = { contains: email.trim(), mode: 'insensitive' };
    }
    if (address.trim()) {
      where.address = { contains: address.trim(), mode: 'insensitive' };
    }
    if (role.trim() && VALID_ROLES.includes(role.trim())) {
      where.role = role.trim();
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            ratings: {
              select: { rating: true },
            },
          },
        },
      },
    });

    const formattedUsers = users.map((user) => {
      const storeStats = user.store
        ? {
            storeId: user.store.id,
            storeName: user.store.name,
            ...calculateAverageRating(user.store.ratings),
          }
        : null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        store: storeStats,
      };
    });

    const allowedSortFields = ['name', 'email', 'address', 'role'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder === 'desc' ? 'desc' : 'asc';

    formattedUsers.sort((a, b) => compareValues(a[safeSortBy], b[safeSortBy], safeOrder));

    return res.json({ users: formattedUsers });
  } catch (err) {
    return next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
            ratings: {
              select: { rating: true },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let storeInfo = null;
    if (user.role === 'STORE_OWNER' && user.store) {
      storeInfo = {
        id: user.store.id,
        name: user.store.name,
        email: user.store.email,
        address: user.store.address,
        ...calculateAverageRating(user.store.ratings),
      };
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        store: storeInfo,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function createStore(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateStorePayload(req.body);

    if (!isValid) {
      return res.status(400).json({
        message: 'Validation failed. Please check the highlighted fields.',
        errors,
      });
    }

    const existingStore = await prisma.store.findUnique({
      where: { email: sanitized.email },
      select: { id: true },
    });

    if (existingStore) {
      return res.status(400).json({
        message: 'A store with this email already exists.',
        errors: { email: 'A store with this email already exists.' },
      });
    }

    if (sanitized.ownerId !== null) {
      const owner = await prisma.user.findUnique({
        where: { id: sanitized.ownerId },
        include: { store: { select: { id: true } } },
      });

      if (!owner) {
        return res.status(400).json({
          message: 'Selected store owner does not exist.',
          errors: { ownerId: 'Selected store owner does not exist.' },
        });
      }

      if (owner.role !== 'STORE_OWNER') {
        return res.status(400).json({
          message: 'Selected user must have the STORE_OWNER role.',
          errors: { ownerId: 'Selected user must have the STORE_OWNER role.' },
        });
      }

      if (owner.store) {
        return res.status(400).json({
          message: 'This store owner is already assigned to another store.',
          errors: { ownerId: 'This store owner is already assigned to another store.' },
        });
      }
    }

    const store = await prisma.store.create({
      data: {
        name: sanitized.name,
        email: sanitized.email,
        address: sanitized.address,
        ownerId: sanitized.ownerId,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return res.status(201).json({
      message: 'Store registered successfully.',
      store: {
        ...store,
        averageRating: null,
        totalRatings: 0,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getStores(req, res, next) {
  try {
    const {
      name = '',
      email = '',
      address = '',
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;

    const where = {};
    if (name.trim()) {
      where.name = { contains: name.trim(), mode: 'insensitive' };
    }
    if (email.trim()) {
      where.email = { contains: email.trim(), mode: 'insensitive' };
    }
    if (address.trim()) {
      where.address = { contains: address.trim(), mode: 'insensitive' };
    }

    const stores = await prisma.store.findMany({
      where,
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        ratings: {
          select: { rating: true },
        },
      },
    });

    const formattedStores = stores.map((store) => {
      const { averageRating, totalRatings } = calculateAverageRating(store.ratings);
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
        owner: store.owner,
        averageRating,
        totalRatings,
        createdAt: store.createdAt,
      };
    });

    const allowedSortFields = ['name', 'email', 'address', 'rating'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder === 'desc' ? 'desc' : 'asc';

    formattedStores.sort((a, b) => {
      if (safeSortBy === 'rating') {
        const aVal = a.averageRating === null ? -1 : a.averageRating;
        const bVal = b.averageRating === null ? -1 : b.averageRating;
        return compareValues(aVal, bVal, safeOrder);
      }
      return compareValues(a[safeSortBy], b[safeSortBy], safeOrder);
    });

    return res.json({ stores: formattedStores });
  } catch (err) {
    return next(err);
  }
}

async function getStoreOwners(req, res, next) {
  try {
    const owners = await prisma.user.findMany({
      where: { role: 'STORE_OWNER' },
      select: {
        id: true,
        name: true,
        email: true,
        store: {
          select: { id: true, name: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return res.json({ owners });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardStats,
  createUser,
  getUsers,
  getUserById,
  createStore,
  getStores,
  getStoreOwners,
};
