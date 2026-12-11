const express = require('express')
const {
  createInterview,
  deleteInterview,
  getInterview,
  listInterviews,
  listUpcomingInterviews,
  updateInterview,
} = require('../controllers/interviewController')
const requireAuth = require('../middleware/auth')

const router = express.Router()

router.use(requireAuth)
router.get('/upcoming', listUpcomingInterviews)
router.route('/').get(listInterviews).post(createInterview)
router.route('/:id').get(getInterview).patch(updateInterview).delete(deleteInterview)

module.exports = router
