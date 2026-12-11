const Interview = require('../models/Interview')
const JobApplication = require('../models/JobApplication')
const asyncHandler = require('../middleware/asyncHandler')
const HttpError = require('../utils/httpError')
const {
  ensureNonEmptyUpdate,
  readDate,
  readObjectBody,
  readObjectId,
  readOptionalUrl,
  readString,
  rejectUnknownFields,
} = require('../utils/validation')

const fields = [
  'jobApplicationId',
  'interviewRound',
  'interviewDate',
  'interviewTime',
  'meetingLink',
  'preparationNotes',
]

function parseInterviewBody(bodyValue, { partial = false } = {}) {
  const body = readObjectBody(bodyValue)
  rejectUnknownFields(body, fields)
  const data = {}

  if (body.jobApplicationId !== undefined) {
    data.jobApplicationId = readObjectId(
      body.jobApplicationId,
      'jobApplicationId',
    )
  }
  if (body.interviewRound !== undefined || !partial) {
    data.interviewRound = readString(body.interviewRound, 'interviewRound', {
      required: !partial,
      max: 120,
    })
  }
  if (body.interviewDate !== undefined || !partial) {
    data.interviewDate = readDate(body.interviewDate, 'interviewDate')
    if (!data.interviewDate) {
      throw new HttpError(400, 'interviewDate is required')
    }
  }
  if (body.interviewTime !== undefined || !partial) {
    const time = readString(body.interviewTime, 'interviewTime', {
      required: !partial,
      max: 5,
    })
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      throw new HttpError(400, 'interviewTime must use 24-hour HH:mm format')
    }
    data.interviewTime = time
  }
  if (body.meetingLink !== undefined) {
    data.meetingLink = readOptionalUrl(body.meetingLink, 'meetingLink')
  }
  if (body.preparationNotes !== undefined) {
    data.preparationNotes = readString(
      body.preparationNotes,
      'preparationNotes',
      { max: 5000 },
    )
  }

  if (!partial && !data.jobApplicationId) {
    throw new HttpError(400, 'jobApplicationId is required')
  }
  if (partial) ensureNonEmptyUpdate(data)
  return data
}

async function ensureOwnedApplication(applicationId, userId) {
  const application = await JobApplication.findOne({
    _id: applicationId,
    userId,
  })
  if (!application) {
    throw new HttpError(404, 'Job application not found')
  }
}

function interviewQuery(userId, upcomingOnly) {
  const filter = { userId }
  if (upcomingOnly) {
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)
    filter.interviewDate = { $gte: today }
  }
  return filter
}

const listInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find(interviewQuery(req.user._id, false))
    .sort({ interviewDate: 1, interviewTime: 1 })
    .populate('jobApplicationId', 'companyName jobRole')
  res.json({ interviews })
})

const listUpcomingInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find(interviewQuery(req.user._id, true))
    .sort({ interviewDate: 1, interviewTime: 1 })
    .populate('jobApplicationId', 'companyName jobRole')
  res.json({ interviews })
})

const getInterview = asyncHandler(async (req, res) => {
  const id = readObjectId(req.params.id, 'interview ID')
  const interview = await Interview.findOne({
    _id: id,
    userId: req.user._id,
  }).populate('jobApplicationId', 'companyName jobRole')
  if (!interview) throw new HttpError(404, 'Interview not found')
  res.json({ interview })
})

const createInterview = asyncHandler(async (req, res) => {
  const data = parseInterviewBody(req.body)
  await ensureOwnedApplication(data.jobApplicationId, req.user._id)
  const interview = await Interview.create({
    ...data,
    userId: req.user._id,
  })
  await interview.populate('jobApplicationId', 'companyName jobRole')
  res.status(201).json({ interview })
})

const updateInterview = asyncHandler(async (req, res) => {
  const id = readObjectId(req.params.id, 'interview ID')
  const data = parseInterviewBody(req.body, { partial: true })

  if (data.jobApplicationId) {
    await ensureOwnedApplication(data.jobApplicationId, req.user._id)
  }

  const interview = await Interview.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    { $set: data },
    { returnDocument: 'after', runValidators: true },
  ).populate('jobApplicationId', 'companyName jobRole')
  if (!interview) throw new HttpError(404, 'Interview not found')
  res.json({ interview })
})

const deleteInterview = asyncHandler(async (req, res) => {
  const id = readObjectId(req.params.id, 'interview ID')
  const interview = await Interview.findOneAndDelete({
    _id: id,
    userId: req.user._id,
  })
  if (!interview) throw new HttpError(404, 'Interview not found')
  res.status(204).end()
})

module.exports = {
  createInterview,
  deleteInterview,
  getInterview,
  listInterviews,
  listUpcomingInterviews,
  updateInterview,
}
