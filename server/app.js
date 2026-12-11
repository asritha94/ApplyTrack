const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const authRoutes = require('./routes/authRoutes')
const applicationRoutes = require('./routes/applicationRoutes')
const interviewRoutes = require('./routes/interviewRoutes')
const { errorHandler, notFound } = require('./middleware/errorHandler')

const app = express()

app.disable('x-powered-by')
app.use(helmet())
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:5173', 'http://127.0.0.1:5173']
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin))
    },
  }),
)
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose')
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/interviews', interviewRoutes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
