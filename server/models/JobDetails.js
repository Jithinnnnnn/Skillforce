const mongoose = require('mongoose');

const jobDetailsSchema = new mongoose.Schema({
  jobTitle: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Job title cannot exceed 100 characters']
  },
  workRole: {
    type: String,
    required: [true, 'Work role is required'],
    trim: true,
    maxlength: [200, 'Work role cannot exceed 200 characters']
  },
  jobStartDate: {  // ✅ Renamed from startDate
    type: Date,
    required: [true, 'Start date is required']
  },
  jobEndDate: {  // ✅ Renamed from endDate
    type: Date,
    validate: {
      validator: function(endDate) {
        return !endDate || endDate > this.jobStartDate;
      },
      message: 'End date must be after start date'
    }
  },
  workStartTime: {  // ✅ Renamed from startTime
    type: String,
    required: [true, 'Start time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time format (HH:MM)']
  },
  workEndTime: {  // ✅ Renamed from endTime and added default
    type: String,
    default: '17:00',  // ✅ Default end time if not provided
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time format (HH:MM)']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters']
  },
  companyName: {  // ✅ Added this field
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  jobType: {  // ✅ Added this field
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Temporary'],
    default: 'Full-time'
  },
  googleMapsUrl: {
    type: String,
    trim: true
  },
  employeesNeeded: {
    type: Number,
    required: [true, 'Number of employees needed is required'],
    min: [1, 'Must need at least 1 employee'],
    max: [1000, 'Cannot exceed 1000 employees']
  },
  salaryType: {
    type: String,
    required: [true, 'Salary type is required'],
    enum: {
      values: ['hourly', 'daily', 'weekly', 'monthly', 'project'],
      message: '{VALUE} is not a valid salary type'
    },
    default: 'daily'
  },
  salaryAmount: {
    type: Number,
    required: [true, 'Salary amount is required'],
    min: [0, 'Salary cannot be negative']
  },
  dressCode: {
    type: String,
    trim: true,
    maxlength: [100, 'Dress code cannot exceed 100 characters']
  },
  languages: {
    type: [String],
    default: []
  },
  jobDescription: {
    type: String,
    required: [true, 'Job description is required'],
    trim: true,
    maxlength: [2000, 'Job description cannot exceed 2000 characters']
  },
  contactName: {
    type: String,
    required: [true, 'Contact name is required'],
    trim: true,
    maxlength: [100, 'Contact name cannot exceed 100 characters']
  },
  contactPhone: {
    type: String,
    required: [true, 'Contact phone is required'],
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  contactEmail: {
    type: String,
    required: [true, 'Contact email is required'],
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email']
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobProvider',
    required: [true, 'Provider ID is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add index for better query performance
jobDetailsSchema.index({ providerId: 1, createdAt: -1 });

module.exports = mongoose.model('JobDetails', jobDetailsSchema);
