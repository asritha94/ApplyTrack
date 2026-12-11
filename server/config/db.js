const mongoose = require('mongoose')

async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to the database')
  }

  await mongoose.connect(uri)
  console.log(`MongoDB connected: ${mongoose.connection.host}`)
  return mongoose.connection
}

module.exports = connectDatabase
