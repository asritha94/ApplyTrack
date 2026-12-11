const express = require('express')
const {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} = require('../controllers/applicationController')
const requireAuth = require('../middleware/auth')

const router = express.Router()

router.use(requireAuth)
router.route('/').get(listApplications).post(createApplication)
router.patch('/:id/status', updateApplicationStatus)
router
  .route('/:id')
  .get(getApplication)
  .patch(updateApplication)
  .delete(deleteApplication)

module.exports = router
