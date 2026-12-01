function calculateAverageRating(ratings) {
  if (!Array.isArray(ratings) || ratings.length === 0) {
    return { averageRating: null, totalRatings: 0 };
  }

  const sum = ratings.reduce((acc, item) => acc + item.rating, 0);
  const averageRating = Math.round((sum / ratings.length) * 10) / 10;

  return {
    averageRating,
    totalRatings: ratings.length,
  };
}

function compareValues(a, b, order = 'asc') {
  const direction = order === 'desc' ? -1 : 1;

  if (a === null || a === undefined) return b === null || b === undefined ? 0 : 1;
  if (b === null || b === undefined) return -1;

  if (typeof a === 'number' && typeof b === 'number') {
    return (a - b) * direction;
  }

  return String(a).localeCompare(String(b), undefined, { sensitivity: 'base' }) * direction;
}

module.exports = {
  calculateAverageRating,
  compareValues,
};
