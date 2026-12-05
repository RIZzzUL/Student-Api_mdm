/**
 * 404 Not Found Middleware
 * Runs when no route matched the incoming request URL.
 */
function notFound(req, res) {
  return res.status(404).json({
    success: false,
    data: null,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    errors: [{ field: 'route', message: 'The requested endpoint does not exist.' }]
  });
}

/**
 * Centralized Express Error Handler (4 arguments: err, req, res, next)
 * Translates Mongoose validation errors, duplicate key errors, malformed JSON,
 * and unexpected server errors into a consistent JSON shape.
 */
function errorHandler(err, req, res, next) {
  // 1. Malformed JSON payload caught by express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Malformed JSON in request body.',
      errors: [{ field: 'body', message: 'Request body must be valid JSON.' }]
    });
  }

  // 2. Mongoose Schema Validation Error -> 400 with field-level errors array
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Validation failed. Please check the submitted fields.',
      errors
    });
  }

  // 3. MongoDB Duplicate Key Error (code 11000) -> 409 Conflict naming the field
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    const label = field === 'rollNo' ? 'Roll number' : field.charAt(0).toUpperCase() + field.slice(1);
    return res.status(409).json({
      success: false,
      data: null,
      message: `Duplicate ${field}: ${label} already exists.`,
      errors: [{ field, message: `${label} is already registered.` }]
    });
  }

  // 4. Mongoose CastError (invalid ObjectId) -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Invalid ID format',
      errors: [{ field: err.path || 'id', message: 'Invalid ID format' }]
    });
  }

  // 5. Fallback for all unexpected server errors -> 500 (log internally, never leak details)
  console.error('[Server Error]', err);
  return res.status(500).json({
    success: false,
    data: null,
    message: 'Internal server error',
    errors: [{ field: 'server', message: 'An unexpected error occurred.' }]
  });
}

module.exports = {
  notFound,
  errorHandler
};
