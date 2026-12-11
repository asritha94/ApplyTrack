const mongoose = require('mongoose')
const HttpError = require('./httpError')

function readObjectBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object')
  }
  return body
}

function rejectUnknownFields(body, allowedFields) {
  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  )

  if (unknownFields.length > 0) {
    throw new HttpError(400, 'Request contains unsupported fields', {
      fields: unknownFields,
    })
  }
}

function readString(
  value,
  field,
  { required = false, max = 2000, trim = true } = {},
) {
  if (value === undefined) {
    if (required) throw new HttpError(400, `${field} is required`)
    return undefined
  }

  if (typeof value !== 'string') {
    throw new HttpError(400, `${field} must be a string`)
  }

  const normalized = trim ? value.trim() : value
  if (required && !normalized.trim()) {
    throw new HttpError(400, `${field} is required`)
  }
  if (normalized.length > max) {
    throw new HttpError(400, `${field} must be at most ${max} characters`)
  }
  return normalized
}

function readEnum(value, field, allowedValues) {
  if (value === undefined) return undefined
  if (!allowedValues.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${allowedValues.join(', ')}`)
  }
  return value
}

function readDate(value, field) {
  if (value === undefined) return undefined
  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw new HttpError(400, `${field} must be a valid date`)
  }

  if (typeof value === 'string') {
    const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    const dateTime = value.match(
      /^(\d{4})-(\d{2})-(\d{2})T.+(?:Z|[+-]\d{2}:\d{2})$/,
    )
    const dateParts = dateOnly || dateTime
    if (!dateParts) {
      throw new HttpError(400, `${field} must use YYYY-MM-DD or ISO 8601 format`)
    }

    const year = Number(dateParts[1])
    const month = Number(dateParts[2])
    const day = Number(dateParts[3])
    const calendarDate = new Date(Date.UTC(year, month - 1, day))
    if (
      calendarDate.getUTCFullYear() !== year ||
      calendarDate.getUTCMonth() !== month - 1 ||
      calendarDate.getUTCDate() !== day
    ) {
      throw new HttpError(400, `${field} must be a valid calendar date`)
    }
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, `${field} must be a valid date`)
  }
  return date
}

function readOptionalUrl(value, field) {
  const url = readString(value, field, { max: 2048 })
  if (!url) return url

  try {
    const parsed = new URL(url)
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error()
  } catch {
    throw new HttpError(400, `${field} must be a valid HTTP or HTTPS URL`)
  }
  return url
}

function readObjectId(value, field) {
  if (!mongoose.isValidObjectId(value)) {
    throw new HttpError(400, `${field} must be a valid ID`)
  }
  return value
}

function ensureNonEmptyUpdate(data) {
  if (Object.keys(data).length === 0) {
    throw new HttpError(400, 'Provide at least one field to update')
  }
}

module.exports = {
  ensureNonEmptyUpdate,
  readDate,
  readEnum,
  readObjectBody,
  readObjectId,
  readOptionalUrl,
  readString,
  rejectUnknownFields,
}
