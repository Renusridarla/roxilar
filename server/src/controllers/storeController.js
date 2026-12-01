const prisma = require('../config/prisma');
const { validateRatingValue } = require('../utils/validators');
const { calculateAverageRating, compareValues } = require('../utils/ratingUtils');

async function listStores(req, res, next) {
  try {
    const {
      name = '',
      address = '',
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;

    const where = {};
    if (name.trim()) {
      where.name = { contains: name.trim(), mode: 'insensitive' };
    }
    if (address.trim()) {
      where.address = { contains: address.trim(), mode: 'insensitive' };
    }

    const stores = await prisma.store.findMany({
      where,
      include: {
        ratings: {
          select: {
            rating: true,
            userId: true,
          },
        },
      },
    });

    const formattedStores = stores.map((store) => {
      const { averageRating, totalRatings } = calculateAverageRating(store.ratings);
      const userRatingObj = store.ratings.find((r) => r.userId === req.user.id);

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating,
        totalRatings,
        userRating: userRatingObj ? userRatingObj.rating : null,
      };
    });

    const allowedSortFields = ['name', 'address', 'rating'];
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

async function rateStore(req, res, next) {
  try {
    const storeId = Number(req.params.storeId);
    if (!Number.isInteger(storeId) || storeId <= 0) {
      return res.status(400).json({ message: 'Invalid store ID.' });
    }

    const { rating } = req.body || {};
    const ratingError = validateRatingValue(rating);
    if (ratingError) {
      return res.status(400).json({
        message: ratingError,
        errors: { rating: ratingError },
      });
    }

    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: { id: true, name: true },
    });

    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const numericRating = Number(rating);

    const savedRating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: req.user.id,
          storeId,
        },
      },
      update: {
        rating: numericRating,
      },
      create: {
        userId: req.user.id,
        storeId,
        rating: numericRating,
      },
    });

    const allStoreRatings = await prisma.rating.findMany({
      where: { storeId },
      select: { rating: true },
    });

    const { averageRating, totalRatings } = calculateAverageRating(allStoreRatings);

    return res.json({
      message: 'Rating saved successfully.',
      storeId,
      userRating: savedRating.rating,
      averageRating,
      totalRatings,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listStores,
  rateStore,
};
