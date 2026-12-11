const mongoose = require('mongoose')

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    jobRole: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    location: { type: String, trim: true, maxlength: 200, default: '' },
    jobType: {
      type: String,
      enum: ['Full-time', 'Internship', 'Part-time'],
      default: 'Full-time',
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Remote',
    },
    applicationDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: [
        'Applied',
        'Under Review',
        'Interview Scheduled',
        'Selected',
        'Rejected',
      ],
      default: 'Applied',
    },
    jobUrl: {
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
        message: 'Job URL must be a valid HTTP or HTTPS URL',
      },
    },
    salary: { type: String, trim: true, maxlength: 120, default: '' },
    notes: { type: String, trim: true, maxlength: 5000, default: '' },
  },
  { timestamps: true },
)

jobApplicationSchema.index({ userId: 1, applicationDate: -1 })

module.exports = mongoose.model('JobApplication', jobApplicationSchema)
