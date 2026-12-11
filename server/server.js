require('dotenv').config()

const app = require('./app')
const connectDatabase = require('./config/db')

const port = Number(process.env.PORT) || 5000

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET to a secret of at least 32 characters')
  }

  await connectDatabase()
  app.listen(port, () => {
    console.log(`ApplyTrack API listening on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error(`Unable to start ApplyTrack API: ${error.message}`)
  process.exitCode = 1
})
