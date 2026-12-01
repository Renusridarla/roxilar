const prisma = require('../config/prisma');
const { calculateAverageRating, compareValues } = require('../utils/ratingUtils');

async function getOwnerDashboard(req, res, next) {
  try {
    const { sortBy = 'date', sortOrder = 'desc' } = req.query;

    const store = await prisma.store.findUnique({
      where: { ownerId: req.user.id },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!store) {
      return res.json({
        store: null,
        averageRating: null,
        totalRatings: 0,
        ratings: [],
      });
    }

    const { averageRating, totalRatings } = calculateAverageRating(store.ratings);

    const formattedRatings = store.ratings.map((item) => ({
      id: item.id,
      userId: item.user.id,
      userName: item.user.name,
      userEmail: item.user.email,
      rating: item.rating,
      date: item.updatedAt,
      createdAt: item.createdAt,
    }));

    const allowedSortFields = ['userName', 'userEmail', 'rating', 'date'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'date';
    const safeOrder = sortOrder === 'asc' ? 'asc' : 'desc';

    formattedRatings.sort((a, b) => {
      if (safeSortBy === 'date') {
        return compareValues(new Date(a.date).getTime(), new Date(b.date).getTime(), safeOrder);
      }
      return compareValues(a[safeSortBy], b[safeSortBy], safeOrder);
    });

    return res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
      },
      averageRating,
      totalRatings,
      ratings: formattedRatings,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getOwnerDashboard,
};
