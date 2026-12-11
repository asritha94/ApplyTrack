const jwt = require('jsonwebtoken')
const asyncHandler = require('./asyncHandler')
const HttpError = require('../utils/httpError')
const User = require('../models/User')

const requireAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.get('authorization')
  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authentication required')
  }

  const token = authorization.slice('Bearer '.length).trim()
  if (!token) throw new HttpError(401, 'Authentication required')
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required to verify authentication tokens')
  }

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new HttpError(401, 'Invalid or expired authentication token')
  }

  const user = await User.findById(payload.sub)
  if (!user) throw new HttpError(401, 'Invalid or expired authentication token')

  req.user = user
  next()
})

module.exports = requireAuth
