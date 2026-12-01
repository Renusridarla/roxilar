function errorHandler(err, req, res, _next) {
  if (err && err.code === 'P2002') {
    const target = Array.isArray(err.meta?.target)
      ? err.meta.target.join(', ')
      : err.meta?.target || 'field';
    return res.status(400).json({
      message: 'A record with this unique value already exists.',
      errors: {
        [target.includes('email') ? 'email' : target]: `This ${target.includes('email') ? 'email' : target} is already registered.`,
      },
    });
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request payload.' });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 ? 'Internal server error. Please try again later.' : err.message;

  if (statusCode === 500) {
    console.error('[Server Error]', err);
  }

  return res.status(statusCode).json({
    message,
    ...(err.errors ? { errors: err.errors } : {}),
  });
}

module.exports = errorHandler;
