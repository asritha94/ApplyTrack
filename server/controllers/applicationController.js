const JobApplication = require('../models/JobApplication')
const Interview = require('../models/Interview')
const asyncHandler = require('../middleware/asyncHandler')
const HttpError = require('../utils/httpError')
const {
  ensureNonEmptyUpdate,
  readDate,
  readEnum,
  readObjectBody,
  readObjectId,
  readOptionalUrl,
  readString,
  rejectUnknownFields,
} = require('../utils/validation')

const fields = [
  'companyName',
  'jobRole',
  'description',
  'location',
  'jobType',
  'workMode',
  'applicationDate',
  'status',
  'jobUrl',
  'salary',
  'notes',
]
const statuses = [
  'Applied',
  'Under Review',
  'Interview Scheduled',
  'Selected',
  'Rejected',
]
const jobTypes = ['Full-time', 'Internship', 'Part-time']
const workModes = ['Remote', 'Hybrid', 'On-site']

function parseApplicationBody(bodyValue, { partial = false } = {}) {
  const body = readObjectBody(bodyValue)
  rejectUnknownFields(body, fields)

  const data = {}
  const stringFields = {
    companyName: { max: 120, required: !partial },
    jobRole: { max: 120, required: !partial },
    description: { max: 5000 },
    location: { max: 200 },
    salary: { max: 120 },
    notes: { max: 5000 },
  }

  for (const [field, options] of Object.entries(stringFields)) {
    if (body[field] !== undefined || options.required) {
      data[field] = readString(body[field], field, options)
    }
  }

  const jobType = readEnum(body.jobType, 'jobType', jobTypes)
  const workMode = readEnum(body.workMode, 'workMode', workModes)
  const status = readEnum(body.status, 'status', statuses)
  const applicationDate = readDate(body.applicationDate, 'applicationDate')
  const jobUrl = readOptionalUrl(body.jobUrl, 'jobUrl')

  if (jobType !== undefined) data.jobType = jobType
  if (workMode !== undefined) data.workMode = workMode
  if (status !== undefined) data.status = status
  if (applicationDate !== undefined) data.applicationDate = applicationDate
  if (jobUrl !== undefined) data.jobUrl = jobUrl

  if (partial) ensureNonEmptyUpdate(data)
  return data
}

function parseListOptions(query) {
  const allowedFields = ['search', 'status', 'sort', 'page', 'limit']
  const unknownFields = Object.keys(query).filter(
    (field) => !allowedFields.includes(field),
  )
  if (unknownFields.length > 0) {
    throw new HttpError(400, 'Unsupported application list filter', {
      fields: unknownFields,
    })
  }
  if (Object.values(query).some((value) => typeof value !== 'string')) {
    throw new HttpError(400, 'Application list filters must be single values')
  }

  const { search, status, sort = 'desc', page = '1', limit = '20' } = query
  const pageNumber = Number(page)
  const limitNumber = Number(limit)

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    throw new HttpError(400, 'page must be a positive integer')
  }
  if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
    throw new HttpError(400, 'limit must be an integer between 1 and 100')
  }
  if (!['asc', 'desc'].includes(sort)) {
    throw new HttpError(400, 'sort must be asc or desc')
  }
  if (status && !statuses.includes(status)) {
    throw new HttpError(400, `status must be one of: ${statuses.join(', ')}`)
  }
  if (search && search.length > 120) {
    throw new HttpError(400, 'search must be at most 120 characters')
  }

  return {
    page: pageNumber,
    limit: limitNumber,
    sort,
    status,
    search: typeof search === 'string' ? search.trim() : '',
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const listApplications = asyncHandler(async (req, res) => {
  const options = parseListOptions(req.query)
  const filter = { userId: req.user._id }
  if (options.status) filter.status = options.status
  if (options.search) {
    const safeSearch = new RegExp(escapeRegex(options.search), 'i')
    filter.$or = [{ companyName: safeSearch }, { jobRole: safeSearch }]
  }

  const [applications, total] = await Promise.all([
    JobApplication.find(filter)
      .sort({ applicationDate: options.sort === 'asc' ? 1 : -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit),
    JobApplication.countDocuments(filter),
  ])

  res.json({
    applications,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      pages: Math.ceil(total / options.limit),
    },
  })
})

const getApplication = asyncHandler(async (req, res) => {
  const id = readObjectId(req.params.id, 'application ID')
  const application = await JobApplication.findOne({
    _id: id,
    userId: req.user._id,
  })
  if (!application) throw new HttpError(404, 'Application not found')
  res.json({ application })
})

const createApplication = asyncHandler(async (req, res) => {
  const data = parseApplicationBody(req.body)
  const application = await JobApplication.create({
    ...data,
    userId: req.user._id,
  })
  res.status(201).json({ application })
})

const updateApplication = asyncHandler(async (req, res) => {
  const id = readObjectId(req.params.id, 'application ID')
  const data = parseApplicationBody(req.body, { partial: true })
  const application = await JobApplication.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    { $set: data },
    { returnDocument: 'after', runValidators: true },
  )
  if (!application) throw new HttpError(404, 'Application not found')
  res.json({ application })
})

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const id = readObjectId(req.params.id, 'application ID')
  const body = readObjectBody(req.body)
  rejectUnknownFields(body, ['status'])
  const status = readEnum(body.status, 'status', statuses)
  if (status === undefined) throw new HttpError(400, 'status is required')

  const application = await JobApplication.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    { $set: { status } },
    { returnDocument: 'after', runValidators: true },
  )
  if (!application) throw new HttpError(404, 'Application not found')
  res.json({ application })
})

const deleteApplication = asyncHandler(async (req, res) => {
  const id = readObjectId(req.params.id, 'application ID')
  const application = await JobApplication.findOneAndDelete({
    _id: id,
    userId: req.user._id,
  })
  if (!application) throw new HttpError(404, 'Application not found')
  await Interview.deleteMany({
    jobApplicationId: application._id,
    userId: req.user._id,
  })
  res.status(204).end()
})

module.exports = {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus,
}
