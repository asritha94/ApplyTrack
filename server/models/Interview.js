const mongoose = require('mongoose')

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      required: true,
      index: true,
    },
    interviewRound: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    interviewDate: { type: Date, required: true },
    interviewTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    meetingLink: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: '',
      validate: {
        validator(value) {
          if (!value) return true
          try {
            return ['http:', 'https:'].includes(new URL(value).protocol)
          } catch {
            return false
          }
        },
        message: 'Meeting link must be a valid HTTP or HTTPS URL',
      },
    },
    preparationNotes: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

interviewSchema.index({ userId: 1, interviewDate: 1 })

module.exports = mongoose.model('Interview', interviewSchema)
