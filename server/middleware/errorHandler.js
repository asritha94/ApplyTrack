const HttpError = require('../utils/httpError')

function notFound(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500
  let message = error.message || 'Internal server error'
  let details = error.details

  if (error.name === 'ValidationError') {
    statusCode = 400
    message = 'Request validation failed'
    details = Object.values(error.errors).map((item) => item.message)
  } else if (error.name === 'CastError') {
    statusCode = 400
    message = `Invalid ${error.path}`
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'An account with this email already exists'
  } else if (error instanceof SyntaxError && 'body' in error) {
    statusCode = 400
    message = 'Request body contains invalid JSON'
  }

  if (statusCode >= 500) {
    console.error(error)
    message = 'Internal server error'
    details = undefined
  }

  res.status(statusCode).json({
    error: {
      message,
      ...(details ? { details } : {}),
    },
  })
}

module.exports = { errorHandler, notFound }
