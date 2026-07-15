import logger from '../utils/logger.js';

export function errorHandler(err, req, res, _next) {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method}`);
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
}

export function notFound(req, res) {
  res.status(404).json({ success: false, error: { message: `Route ${req.originalUrl} not found` } });
}
