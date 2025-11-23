const mongoose = require('mongoose');

const scamReportSchema = new mongoose.Schema({
  // Report details
  reason: {
    type: String,
    required: [true, 'Report reason is required'],
    trim: true,
    maxlength: [1000, 'Report reason cannot exceed 1000 characters'],
    minlength: [10, 'Please provide a detailed reason (minimum 10 characters)']
  },

  // References
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobSeeker',
    required: [true, 'Reporter ID is required']
  },

  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobDetails',
    required: [true, 'Job ID is required']
  },

  jobProviderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobProvider',
    required: [true, 'Job Provider ID is required']
  },

  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
    default: 'pending'  // ✅ FIXED: Changed from 'Applied' to 'pending'
  },

  reportedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Prevent duplicate reports from same user for same job
scamReportSchema.index({ reportedBy: 1, jobId: 1 }, { unique: true });

// Index for admin queries
scamReportSchema.index({ status: 1, reportedAt: -1 });
scamReportSchema.index({ jobProviderId: 1, status: 1 });

module.exports = mongoose.model('ScamReport', scamReportSchema);
