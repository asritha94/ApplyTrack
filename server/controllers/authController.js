const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const asyncHandler = require('../middleware/asyncHandler')
const User = require('../models/User')
const HttpError = require('../utils/httpError')
const {
  readObjectBody,
  rejectUnknownFields,
  readString,
} = require('../utils/validation')

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required to create authentication tokens')
  }

  return jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

const register = asyncHandler(async (req, res) => {
  const body = readObjectBody(req.body)
  rejectUnknownFields(body, ['name', 'email', 'password'])

  const name = readString(body.name, 'name', { required: true, max: 100 })
  const email = readString(body.email, 'email', { required: true, max: 254 })
    .toLowerCase()
  const password = readString(body.password, 'password', {
    required: true,
    max: 72,
    trim: false,
  })

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'email must be a valid email address')
  }
  if (password.length < 8) {
    throw new HttpError(400, 'password must be at least 8 characters')
  }

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    throw new HttpError(409, 'An account with this email already exists')
  }

  const user = await User.create({ name, email, password })
  res.status(201).json({
    token: createToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  })
})

const login = asyncHandler(async (req, res) => {
  const body = readObjectBody(req.body)
  rejectUnknownFields(body, ['email', 'password'])

  const email = readString(body.email, 'email', { required: true, max: 254 })
    .toLowerCase()
  const password = readString(body.password, 'password', {
    required: true,
    max: 72,
    trim: false,
  })

  const user = await User.findOne({ email }).select('+password')
  const passwordMatches = user
    ? await bcrypt.compare(password, user.password)
    : false

  if (!passwordMatches) {
    throw new HttpError(401, 'Email or password is incorrect')
  }

  res.json({
    token: createToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  })
})

const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt,
    },
  })
})

module.exports = { getCurrentUser, login, register }
