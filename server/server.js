const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');

// Import models
const Feedback = require('./models/Feedbacks'); // Your existing feedback model
const JobProvider = require('./models/JobProvider');
const JobDetails = require('./models/JobDetails');
const JobSeeker = require('./models/JobSeeker');
const JobApplication = require('./models/JobApplication');

const app = express();
const PORT = process.env.PORT || 5000;

// JWT Secret (In production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

// 🌟 Middleware
app.use(cors());
app.use(express.json());

// Enable mongoose debugging for development
mongoose.set('debug', process.env.NODE_ENV === 'development');

// 🔐 JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token is required'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    req.user = user;
    next();
  });
};

// 🏠 Basic route
app.get('/', (req, res) => {
  res.json({
    message: '🚀 SKILLFORCE Backend API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/jobprovider/register, /api/jobprovider/login',
      jobs: '/api/jobs (POST), /api/jobs/provider/:providerId (GET)',
      feedback: '/api/feedback (existing)'
    }
  });
});

// 📝 Job Provider Registration
app.post('/api/jobprovider/register', async (req, res) => {
  try {
    console.log('🔐 Registration attempt for:', req.body.email);
    const { companyName, email, password } = req.body;

    // Basic validation
    if (!companyName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Company name, email, and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingProvider = await JobProvider.findOne({ email });
    if (existingProvider) {
      return res.status(400).json({
        success: false,
        message: 'Company with this email already exists'
      });
    }

    // Create new job provider
    const jobProvider = new JobProvider({
      companyName,
      email,
      password
    });

    await jobProvider.save();

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: jobProvider._id,
        email: jobProvider.email,
        companyName: jobProvider.companyName
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ Registration successful for:', email);

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      data: {
        userId: jobProvider._id,
        companyName: jobProvider.companyName,
        email: jobProvider.email,
        token
      }
    });

  } catch (error) {
    console.error('❌ Registration error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 🔑 Job Provider Login
app.post('/api/jobprovider/login', async (req, res) => {
  try {
    console.log('🔐 Login attempt for:', req.body.email);
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find job provider
    const jobProvider = await JobProvider.findOne({ email });
    if (!jobProvider) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await jobProvider.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: jobProvider._id,
        email: jobProvider.email,
        companyName: jobProvider.companyName
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ Login successful for:', email);

    res.json({
      success: true,
      message: 'Login successful!',
      data: {
        userId: jobProvider._id,
        companyName: jobProvider.companyName,
        email: jobProvider.email,
        token
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 💼 ENHANCED Create Job Posting (Protected Route) - MAIN FIX
app.post('/api/jobs', authenticateToken, async (req, res) => {
  try {
    // 🔍 Enhanced Authentication Check
    console.log('🔐 Authentication Details:', {
      userId: req.user?.userId,
      userIdType: typeof req.user?.userId,
      isValidObjectId: mongoose.Types.ObjectId.isValid(req.user?.userId),
      email: req.user?.email,
      companyName: req.user?.companyName
    });

    // 🔍 MongoDB Connection Status
    console.log('🗄️ MongoDB Status:', {
      readyState: mongoose.connection.readyState,
      dbName: mongoose.connection.db?.databaseName,
      host: mongoose.connection.host
    });

    // 🔍 Raw Data Analysis
    console.log('📝 Raw Request Data:', JSON.stringify(req.body, null, 2));

    // Data processing with your schema requirements
    const jobData = { ...req.body };
    
    // Ensure providerId is properly set
    jobData.providerId = req.user.userId;
    
    // Process languages if it's a string
    if (typeof jobData.languages === 'string') {
      jobData.languages = jobData.languages
        .split(',')
        .map(lang => lang.trim())
        .filter(Boolean);
      console.log('🔄 Processed languages:', jobData.languages);
    }

    // Convert string numbers to actual numbers
    if (typeof jobData.employeesNeeded === 'string') {
      jobData.employeesNeeded = parseInt(jobData.employeesNeeded);
    }
    if (typeof jobData.salaryAmount === 'string') {
      jobData.salaryAmount = parseFloat(jobData.salaryAmount);
    }

    // Convert date strings to Date objects

    // Convert date strings to Date objects
if (jobData.jobStartDate && typeof jobData.jobStartDate === 'string') {  // ✅ Changed from startDate
  jobData.jobStartDate = new Date(jobData.jobStartDate);
}
if (jobData.jobEndDate && typeof jobData.jobEndDate === 'string') {  // ✅ Changed from endDate
  jobData.jobEndDate = new Date(jobData.jobEndDate);
}


    console.log('📋 Processed Job Data:', JSON.stringify(jobData, null, 2));

    // 🔍 Required Fields Check (based on your schema)
// 🔍 Required Fields Check (based on your schema)
const requiredFields = [
  'jobTitle', 'workRole', 'jobStartDate', 'workStartTime', 'location',  // ✅ Changed from startDate/startTime
  'employeesNeeded', 'salaryType', 'salaryAmount', 'jobDescription',
  'contactName', 'contactPhone', 'contactEmail', 'providerId', 'companyName'  // ✅ Added companyName
];


    const missingFields = requiredFields.filter(field => {
      const value = jobData[field];
      return value === undefined || value === null || value === '';
    });

    if (missingFields.length > 0) {
      console.error('❌ Missing Required Fields:', missingFields);
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missingFields,
        receivedFields: Object.keys(jobData)
      });
    }

    // 🔍 Data Type Validation
    console.log('🔍 Data Types Check:', {
      employeesNeeded: {
        value: jobData.employeesNeeded,
        type: typeof jobData.employeesNeeded,
        isNumber: !isNaN(jobData.employeesNeeded)
      },
      salaryAmount: {
        value: jobData.salaryAmount,
        type: typeof jobData.salaryAmount,
        isNumber: !isNaN(jobData.salaryAmount)
      },
      startDate: {
        value: jobData.startDate,
        type: typeof jobData.startDate,
        isDate: jobData.startDate instanceof Date
      },
      providerId: {
        value: jobData.providerId,
        isValidObjectId: mongoose.Types.ObjectId.isValid(jobData.providerId)
      }
    });

    // 🔍 Schema Analysis
    console.log('🏗️ JobDetails Schema Info:', {
      modelName: JobDetails.modelName,
      collectionName: JobDetails.collection.name,
      schemaFields: Object.keys(JobDetails.schema.paths),
      requiredSchemaFields: Object.keys(JobDetails.schema.paths).filter(path => 
        JobDetails.schema.paths[path].isRequired
      )
    });

    // Create and validate the job
    console.log('🏗️ Creating JobDetails document...');
    const job = new JobDetails(jobData);
    
    // Run validation
    console.log('✅ Running validation...');
    const validationError = job.validateSync();
    
    if (validationError) {
      console.error('❌ Validation Errors:', {
        errorCount: Object.keys(validationError.errors).length,
        errors: Object.entries(validationError.errors).map(([field, error]) => ({
          field,
          message: error.message,
          kind: error.kind,
          value: error.value,
          valueType: typeof error.value
        }))
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.entries(validationError.errors).map(([field, error]) => ({
          field,
          message: error.message,
          receivedValue: error.value,
          expectedType: error.kind
        }))
      });
    }

    // Save to database
    console.log('💾 Attempting to save to database...');
    const savedJob = await job.save();
    
    console.log('✅ Job saved successfully!', {
      jobId: savedJob._id,
      jobTitle: savedJob.jobTitle,
      createdAt: savedJob.createdAt
    });

    // Post-save verification
    const verification = await JobDetails.findById(savedJob._id);
    console.log('🔍 Post-save verification:', verification ? 'SUCCESS - Job found in database' : 'FAILED - Job not found');
    
    // Count total jobs
    const totalJobs = await JobDetails.countDocuments();
    console.log('📊 Total jobs in collection:', totalJobs);

    // List collections to ensure jobdetails exists
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📂 Available collections:', collections.map(col => col.name));

    res.status(201).json({
      success: true,
      message: 'Job posted successfully!',
      data: {
        id: savedJob._id,
        jobTitle: savedJob.jobTitle,
        createdAt: savedJob.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Complete Error Details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      validationErrors: error.errors ? Object.keys(error.errors) : 'None',
      stack: error.stack?.split('\n').slice(0, 5)
    });

    // Handle specific error types
    if (error.name === 'ValidationError') {
      const validationErrors = Object.entries(error.errors).map(([field, err]) => ({
        field,
        message: err.message,
        value: err.value,
        type: typeof err.value
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Invalid ${error.path}: ${error.value}`
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate entry found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to save job posting',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// 📋 Get Jobs by Provider (Protected Route)
app.get('/api/jobs/provider/:providerId', authenticateToken, async (req, res) => {
  try {
    const { providerId } = req.params;

    // Check if user is requesting their own jobs
    if (providerId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own jobs.'
      });
    }

    const jobs = await JobDetails.find({ providerId })
      .sort({ createdAt: -1 })
      .populate('providerId', 'companyName email');

    console.log('📋 Retrieved', jobs.length, 'jobs for provider:', providerId);

    res.json({
      success: true,
      message: `Found ${jobs.length} job(s)`,
      data: jobs
    });

  } catch (error) {
    console.error('❌ Error fetching jobs:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 📬 Your existing feedback endpoint (keeping it unchanged)
// 📬 FIXED Feedback Submission Endpoint
// ✅ COMPLETE FIXED FEEDBACK ENDPOINT - Replace in server.js
app.post('/api/feedback', async (req, res) => {
  try {
    console.log('📥 Raw request body:', req.body);
    console.log('📥 Request headers:', req.headers);
    
    const { name, email, message } = req.body;
    
    console.log('📋 Extracted data:', { name, email, message });

    // Validate all fields are present
    if (!name || !email || !message) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'All fields (name, email, message) are required',
        receivedData: { name, email, message }
      });
    }

    // Validate field types and lengths
    const validationErrors = [];
    
    if (typeof name !== 'string' || name.trim().length < 2) {
      validationErrors.push('Name must be at least 2 characters');
    }
    if (typeof name !== 'string' || name.trim().length > 100) {
      validationErrors.push('Name must be less than 100 characters');
    }

    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      validationErrors.push('Please provide a valid email address');
    }

    if (typeof message !== 'string' || message.trim().length < 10) {
      validationErrors.push('Message must be at least 10 characters');
    }
    if (typeof message !== 'string' || message.trim().length > 1000) {
      validationErrors.push('Message must be less than 1000 characters');
    }

    if (validationErrors.length > 0) {
      console.log('❌ Validation errors:', validationErrors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Create feedback document
    const feedbackData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim()
    };

    console.log('💾 Creating feedback document with:', feedbackData);

    const feedback = new Feedback(feedbackData);
    const savedFeedback = await feedback.save();

    console.log('✅ Feedback saved successfully:', {
      id: savedFeedback._id,
      name: savedFeedback.name,
      email: savedFeedback.email,
      createdAt: savedFeedback.createdAt
    });

    // Verify save by counting
    const totalCount = await Feedback.countDocuments();
    console.log('📊 Total feedbacks in database:', totalCount);

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback! We\'ll get back to you soon.',
      data: {
        id: savedFeedback._id,
        name: savedFeedback.name,
        email: savedFeedback.email,
        createdAt: savedFeedback.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Complete error details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: error.stack
    });

    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Database validation failed',
        errors: validationErrors
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate entry detected'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});



// 🔐 JobSeeker Authentication Routes
// JobSeeker Registration
// 🔐 JobSeeker Registration - FIXED VERSION
// 🔐 JobSeeker Registration - DEBUG VERSION
// 🔐 JobSeeker Registration - COMPLETE FIXED VERSION WITH DEBUG
app.post('/api/jobseeker/register', async (req, res) => {
  try {
    console.log('📝 JobSeeker registration attempt:', req.body.email);
    console.log('📋 Received data:', JSON.stringify(req.body, null, 2));

    // Extract all fields
    const { name, email, age, password, sex, aadhaarNumber } = req.body;
    console.log('Step 1: Fields extracted successfully');

    // Basic validation
    if (!name || !email || !age || !password || !sex || !aadhaarNumber) {
      console.log('Step 2: Missing fields - returning 400');
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
        missingFields: { name: !name, email: !email, age: !age, password: !password, sex: !sex, aadhaarNumber: !aadhaarNumber }
      });
    }

    // Validate Aadhaar format
    const cleanedAadhaar = aadhaarNumber.replace(/\s+/g, '');
    if (!/^\d{12}$/.test(cleanedAadhaar)) {
      console.log('Step 3: Invalid Aadhaar format - returning 400');
      return res.status(400).json({
        success: false,
        message: 'Aadhaar number must be exactly 12 digits'
      });
    }
    console.log('Step 3: Aadhaar validated successfully');

    // Check existing email
    console.log('Step 4: Checking for existing email...');
    const existingJobSeeker = await JobSeeker.findOne({ email });
    console.log('Step 4: Existing email check complete', { found: !!existingJobSeeker });
    if (existingJobSeeker) {
      console.log('Step 4: Duplicate email found - returning 400');
      return res.status(400).json({
        success: false,
        message: 'Job seeker with this email already exists'
      });
    }

    // Check existing Aadhaar
    console.log('Step 5: Checking for existing Aadhaar...');
    const existingAadhaar = await JobSeeker.findOne({ aadhaarNumber: cleanedAadhaar });
    console.log('Step 5: Existing Aadhaar check complete', { found: !!existingAadhaar });
    if (existingAadhaar) {
      console.log('Step 5: Duplicate Aadhaar found - returning 400');
      return res.status(400).json({
        success: false,
        message: 'This Aadhaar number is already registered'
      });
    }

    // Create new JobSeeker
    console.log('Step 6: Creating new JobSeeker object...');
    const jobSeeker = new JobSeeker({
      name,
      email,
      age: parseInt(age),
      password,
      sex,
      aadhaarNumber: cleanedAadhaar
    });
    console.log('Step 6: JobSeeker object created');

    // Save to database
    console.log('Step 7: Saving to database...');
    await jobSeeker.save();
    console.log('✅ Step 7: JobSeeker saved successfully:', {
      id: jobSeeker._id,
      email: jobSeeker.email,
      name: jobSeeker.name
    });

    // Generate JWT
    const token = jwt.sign({ id: jobSeeker._id, type: 'jobseeker' }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      success: true,
      message: 'Job seeker registered successfully',
      token,
      jobSeeker: {
        id: jobSeeker._id,
        name: jobSeeker.name,
        email: jobSeeker.email,
        age: jobSeeker.age,
        sex: jobSeeker.sex
      }
    });
  } catch (error) {
    console.error('❌ JobSeeker registration error:', error.message);
    console.error('Error details:', { name: error.name, message: error.message, code: error.code });
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ success: false, message: 'Validation error', errors });
    }
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ success: false, message: `This ${field} is already registered` });
    }
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});




// JobSeeker Login
app.post('/api/jobseeker/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find job seeker
    const jobSeeker = await JobSeeker.findOne({ email });
    if (!jobSeeker) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await jobSeeker.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: jobSeeker._id, type: 'jobseeker' },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      jobSeeker: {
        id: jobSeeker._id,
        name: jobSeeker.name,
        email: jobSeeker.email,
        age: jobSeeker.age,
        sex: jobSeeker.sex
      }
    });

  } catch (error) {
    console.error('JobSeeker login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// 📋 Job Routes for JobSeekers
// Get all available jobs
app.get('/api/jobs/all', async (req, res) => {
  try {
    const jobs = await JobDetails.find({ employeesNeeded: { $gt: 0 } })
      .populate('providerId', 'companyName email contactPhone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      jobs
    });

  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs'
    });
  }
});

// Apply for a job (protected route) - WITH DUPLICATE DATE PREVENTION
app.post('/api/jobs/apply', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.body;
    const jobSeekerId = req.user.id;

    console.log('🔍 Job Application Attempt:', { jobId, jobSeekerId });

    // Check if job exists and has available positions
    const job = await JobDetails.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    console.log('✅ Job found:', { 
      jobTitle: job.jobTitle, 
      jobStartDate: job.jobStartDate,
      employeesNeeded: job.employeesNeeded 
    });

    if (job.employeesNeeded <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No positions available for this job'
      });
    }

    // Check if already applied to this specific job
    const existingApplication = await JobApplication.findOne({
      jobId,
      jobSeekerId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    console.log('✅ No duplicate application for same job');

    // 🚨 NEW: Check for applications with the same jobStartDate
    // Get all applications by this job seeker
    const jobSeekerApplications = await JobApplication.find({ jobSeekerId })
      .populate('jobId', 'jobStartDate jobTitle');

    console.log('🔍 Found existing applications:', jobSeekerApplications.length);

    // Check if any existing application has the same jobStartDate
    const currentJobStartDate = new Date(job.jobStartDate).toDateString();
    
    const conflictingApplication = jobSeekerApplications.find(app => {
      if (!app.jobId || !app.jobId.jobStartDate) return false;
      const existingJobStartDate = new Date(app.jobId.jobStartDate).toDateString();
      return existingJobStartDate === currentJobStartDate;
    });

    if (conflictingApplication) {
      console.log('❌ Conflicting job start date detected:', {
        currentJob: job.jobTitle,
        currentStartDate: currentJobStartDate,
        conflictingJob: conflictingApplication.jobId?.jobTitle,
        conflictingStartDate: new Date(conflictingApplication.jobId?.jobStartDate).toDateString()
      });

      return res.status(400).json({
        success: false,
        message: "Can't apply for two jobs at the same time"
      });
    }

    console.log('✅ No conflicting job start dates');

    // Create application
    const application = new JobApplication({
      jobId,
      jobSeekerId
    });

    await application.save();
    console.log('✅ Application saved:', application._id);

    // Reduce available positions
    await JobDetails.findByIdAndUpdate(jobId, {
      $inc: { employeesNeeded: -1 }
    });

    console.log('✅ Employee count decremented');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    });

  } catch (error) {
    console.error('❌ Error applying for job:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting application'
    });
  }
});


// Get job seeker's applications
app.get('/api/jobseeker/applications', authenticateToken, async (req, res) => {
  try {
    const jobSeekerId = req.user.id;

    const applications = await JobApplication.find({ jobSeekerId })
      .populate('jobId')
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      applications
    });

  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applications'
    });
  }
});


// Update application status (for job providers)
app.put('/api/jobs/applications/:applicationId/status', authenticateToken, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;
    
    // Validate status
    if (!['pending', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, accepted, or rejected'
      });
    }

    // Find application and verify it belongs to this provider's job
    const application = await JobApplication.findById(applicationId)
      .populate('jobId');
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Verify the job belongs to the authenticated provider
    if (application.jobId.providerId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Update status
    application.status = status;
    await application.save();

    console.log('✅ Application status updated:', {
      applicationId,
      newStatus: status,
      jobId: application.jobId._id
    });

    res.json({
      success: true,
      message: 'Application status updated successfully',
      application
    });

  } catch (error) {
    console.error('❌ Error updating application status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating application status'
    });
  }
});

// Get applicants for a job (for job providers)
app.get('/api/jobs/:jobId/applicants', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;

    const applications = await JobApplication.find({ jobId })
      .populate('jobSeekerId', 'name email age sex')
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      applications
    });

  } catch (error) {
    console.error('Error fetching applicants:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applicants'
    });
  }
});

// 🔗 Connect to MongoDB and start server
mongoose.connect('mongodb://localhost:27017/skillforce')
  .then(() => {
    console.log('🎯 Connected to MongoDB - skillforce database');
    
    app.listen(PORT, () => {
      console.log(`🚀 SKILLFORCE Backend Server is running on port ${PORT}`);
      console.log(`📱 API Base URL: http://localhost:${PORT}`);
      console.log('🔐 JWT Authentication: Enabled');
      console.log('📋 Available Collections: jobproviders, jobdetails, feedbacks, jobseeker');
      console.log('🐛 Debug Mode:', process.env.NODE_ENV === 'development' ? 'ON' : 'OFF');
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  });

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server gracefully...');
  await mongoose.connection.close();
  console.log('📴 MongoDB connection closed');
  process.exit(0);
});

// Import ScamReport model at the top of server.js
const ScamReport = require('./models/ScamReport');

// 🚨 Scam Reporting Routes

// Submit a scam report (Protected route - JobSeeker only)
app.post('/api/scam-reports', authenticateToken, async (req, res) => {
  try {
    const { jobId, reason } = req.body;
    const reportedBy = req.user.id; // JobSeeker ID from JWT

    // Validate input
    if (!jobId || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Job ID and reason are required'
      });
    }

    // Check if job exists
    const job = await JobDetails.findById(jobId).populate('providerId');
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check for duplicate report
    const existingReport = await ScamReport.findOne({
      reportedBy,
      jobId
    });

    if (existingReport) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this job'
      });
    }

    // Create new report
    const scamReport = new ScamReport({
      reason: reason.trim(),
      reportedBy,
      jobId,
      jobProviderId: job.providerId._id
    });

    await scamReport.save();

    console.log('🚨 New scam report submitted:', {
      reportId: scamReport._id,
      jobId,
      reportedBy
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      reportId: scamReport._id
    });

  } catch (error) {
    console.error('❌ Scam report error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this job'
      });
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while submitting report'
    });
  }
});

// Get user's submitted reports (Protected route - JobSeeker only)
app.get('/api/scam-reports/my-reports', authenticateToken, async (req, res) => {
  try {
    const reportedBy = req.user.id;

    const reports = await ScamReport.find({ reportedBy })
      .populate('jobId', 'jobTitle workRole companyName location')
      .populate('jobProviderId', 'companyName email')
      .sort({ reportedAt: -1 });

    res.json({
      success: true,
      reports
    });

  } catch (error) {
    console.error('❌ Error fetching user reports:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reports'
    });
  }
});

// Check if user has reported a specific job
app.get('/api/scam-reports/check/:jobId', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;
    const reportedBy = req.user.id;

    const report = await ScamReport.findOne({ reportedBy, jobId });

    res.json({
      success: true,
      hasReported: !!report,
      reportId: report ? report._id : null
    });

  } catch (error) {
    console.error('❌ Error checking report status:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking report status'
    });
  }
});


// Import Admin model
const Admin = require('./models/Admin');

// Admin Authentication Middleware
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Admin access token is required' });
  }

  jwt.verify(token, JWT_SECRET, (err, admin) => {
    if (err || admin.type !== 'admin') {
      return res.status(403).json({ success: false, message: 'Invalid admin token' });
    }
    req.admin = admin;
    next();
  });
};

// === ADMIN AUTHENTICATION ROUTES ===

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email, isActive: true });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, email: admin.email, username: admin.username, role: admin.role, type: 'admin' },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      success: true,
      message: 'Admin login successful',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// === ADMIN DASHBOARD ROUTES ===

// Dashboard Overview
app.get('/api/admin/dashboard', authenticateAdmin, async (req, res) => {
  try {
    const [
      totalJobSeekers,
      totalJobProviders,
      totalJobs,
      totalApplications,
      totalFeedbacks,
      totalScamReports,
      activeJobs,
      pendingApplications
    ] = await Promise.all([
      JobSeeker.countDocuments(),
      JobProvider.countDocuments(),
      JobDetails.countDocuments(),
      JobApplication.countDocuments(),
      Feedback.countDocuments(),
      ScamReport.countDocuments(),
      JobDetails.countDocuments({ employeesNeeded: { $gt: 0 } }),
      JobApplication.countDocuments({ status: 'pending' })
    ]);

    res.json({
      success: true,
      data: {
        totalJobSeekers,
        totalJobProviders,
        totalJobs,
        totalApplications,
        totalFeedbacks,
        totalScamReports,
        activeJobs,
        pendingApplications
      }
    });
  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({ success: false, message: 'Error fetching dashboard data' });
  }
});

// === JOB SEEKERS MANAGEMENT ===

// Get all job seekers
app.get('/api/admin/jobseekers', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = search ? {
      $or: [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ]
    } : {};

    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    const jobSeekers = await JobSeeker.find(query)
      .select('-password')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await JobSeeker.countDocuments(query);

    res.json({
      success: true,
      data: jobSeekers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching job seekers:', error);
    res.status(500).json({ success: false, message: 'Error fetching job seekers' });
  }
});

// Update job seeker
app.put('/api/admin/jobseekers/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age, sex } = req.body;

    const jobSeeker = await JobSeeker.findByIdAndUpdate(
      id,
      { name, email, age, sex },
      { new: true, runValidators: true }
    ).select('-password');

    if (!jobSeeker) {
      return res.status(404).json({ success: false, message: 'Job seeker not found' });
    }

    res.json({ success: true, data: jobSeeker });
  } catch (error) {
    console.error('Error updating job seeker:', error);
    res.status(500).json({ success: false, message: 'Error updating job seeker' });
  }
});

// Delete job seeker
app.delete('/api/admin/jobseekers/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Also delete related applications and reports
    await Promise.all([
      JobSeeker.findByIdAndDelete(id),
      JobApplication.deleteMany({ jobSeekerId: id }),
      ScamReport.deleteMany({ reportedBy: id })
    ]);

    res.json({ success: true, message: 'Job seeker deleted successfully' });
  } catch (error) {
    console.error('Error deleting job seeker:', error);
    res.status(500).json({ success: false, message: 'Error deleting job seeker' });
  }
});

// === JOB PROVIDERS MANAGEMENT ===

// Get all job providers
app.get('/api/admin/jobproviders', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = search ? {
      $or: [
        { companyName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ]
    } : {};

    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    const jobProviders = await JobProvider.find(query)
      .select('-password')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Add job count for each provider
    const providersWithStats = await Promise.all(
      jobProviders.map(async (provider) => {
        const jobCount = await JobDetails.countDocuments({ providerId: provider._id });
        return { ...provider.toObject(), jobCount };
      })
    );

    const total = await JobProvider.countDocuments(query);

    res.json({
      success: true,
      data: providersWithStats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching job providers:', error);
    res.status(500).json({ success: false, message: 'Error fetching job providers' });
  }
});

// ✅ DELETE Job Provider (MISSING ENDPOINT - ADD THIS)
app.delete('/api/admin/jobproviders/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🗑️ Admin attempting to delete job provider:', id);
    
    // Validate if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job provider ID format'
      });
    }
    
    // Delete provider and related data
    const [deletedProvider, deletedJobs, deletedApplications, deletedReports] = await Promise.all([
      JobProvider.findByIdAndDelete(id),
      JobDetails.deleteMany({ providerId: id }),
      JobApplication.deleteMany({ jobId: { $in: await JobDetails.find({ providerId: id }).select('_id') } }),
      ScamReport.deleteMany({ jobProviderId: id })
    ]);
    
    if (!deletedProvider) {
      return res.status(404).json({
        success: false,
        message: 'Job provider not found'
      });
    }
    
    console.log('✅ Job provider deleted successfully:', {
      providerId: deletedProvider._id,
      companyName: deletedProvider.companyName,
      jobsDeleted: deletedJobs.deletedCount,
      applicationsDeleted: deletedApplications.deletedCount,
      reportsDeleted: deletedReports.deletedCount
    });
    
    res.json({
      success: true,
      message: 'Job provider and related data deleted successfully',
      deletedData: {
        provider: deletedProvider.companyName,
        jobsDeleted: deletedJobs.deletedCount,
        applicationsDeleted: deletedApplications.deletedCount,
        reportsDeleted: deletedReports.deletedCount
      }
    });
  } catch (error) {
    console.error('❌ Error deleting job provider:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job provider',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// ✅ DELETE Scam Report (MISSING ENDPOINT - ADD THIS)
app.delete('/api/admin/scam-reports/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🗑️ Admin attempting to delete scam report:', id);
    
    // Validate if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid scam report ID format'
      });
    }
    
    // Find and delete the scam report
    const deletedReport = await ScamReport.findByIdAndDelete(id);
    
    if (!deletedReport) {
      return res.status(404).json({
        success: false,
        message: 'Scam report not found'
      });
    }
    
    console.log('✅ Scam report deleted successfully:', {
      id: deletedReport._id,
      reportedBy: deletedReport.reportedBy,
      jobId: deletedReport.jobId
    });
    
    res.json({
      success: true,
      message: 'Scam report deleted successfully',
      deletedReport: {
        id: deletedReport._id,
        status: deletedReport.status,
        deletedAt: new Date()
      }
    });
  } catch (error) {
    console.error('❌ Error deleting scam report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete scam report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// === JOB DETAILS MANAGEMENT ===

// Get all jobs
app.get('/api/admin/jobs', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    let query = {};
    if (search) {
      query.$or = [
        { jobTitle: new RegExp(search, 'i') },
        { location: new RegExp(search, 'i') },
        { workRole: new RegExp(search, 'i') }
      ];
    }
    
    if (status === 'active') query.employeesNeeded = { $gt: 0 };
    if (status === 'filled') query.employeesNeeded = 0;

    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    const jobs = await JobDetails.find(query)
      .populate('providerId', 'companyName email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await JobDetails.countDocuments(query);

    res.json({
      success: true,
      data: jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ success: false, message: 'Error fetching jobs' });
  }
});

// Delete job
app.delete('/api/admin/jobs/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Also delete related applications
    await Promise.all([
      JobDetails.findByIdAndDelete(id),
      JobApplication.deleteMany({ jobId: id }),
      ScamReport.deleteMany({ jobId: id })
    ]);

    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ success: false, message: 'Error deleting job' });
  }
});

// === FEEDBACKS MANAGEMENT ===

// Get all feedbacks
app.get('/api/admin/feedbacks', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = search ? {
      $or: [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { message: new RegExp(search, 'i') }
      ]
    } : {};

    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    const feedbacks = await Feedback.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Feedback.countDocuments(query);

    res.json({
      success: true,
      data: feedbacks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching feedbacks:', error);
    res.status(500).json({ success: false, message: 'Error fetching feedbacks' });
  }
});


// Delete feedback (Admin only) - ADD THIS AFTER authenticateAdmin is defined
app.delete('/api/admin/feedbacks/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🗑️ Admin attempting to delete feedback:', id);
    
    // Validate if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid feedback ID format'
      });
    }

    // Find and delete the feedback
    const deletedFeedback = await Feedback.findByIdAndDelete(id);
    
    if (!deletedFeedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    console.log('✅ Feedback deleted successfully:', {
      id: deletedFeedback._id,
      name: deletedFeedback.name,
      email: deletedFeedback.email
    });

    res.json({
      success: true,
      message: 'Feedback deleted successfully',
      deletedFeedback: {
        id: deletedFeedback._id,
        name: deletedFeedback.name,
        email: deletedFeedback.email,
        deletedAt: new Date()
      }
    });

  } catch (error) {
    console.error('❌ Error deleting feedback:', {
      error: error.message,
      stack: error.stack?.split('\n').slice(0, 3)
    });
    
    res.status(500).json({
      success: false,
      message: 'Failed to delete feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});


// === SCAM REPORTS MANAGEMENT ===

// Get all scam reports
app.get('/api/admin/scam-reports', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', sortBy = 'reportedAt', sortOrder = 'desc' } = req.query;
    
    const query = status ? { status } : {};
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    const reports = await ScamReport.find(query)
      .populate('reportedBy', 'name email')
      .populate('jobId', 'jobTitle companyName location')
      .populate('jobProviderId', 'companyName email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ScamReport.countDocuments(query);

    res.json({
      success: true,
      data: reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching scam reports:', error);
    res.status(500).json({ success: false, message: 'Error fetching scam reports' });
  }
});

// Update scam report status
app.put('/api/admin/scam-reports/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const report = await ScamReport.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('reportedBy', 'name email')
     .populate('jobId', 'jobTitle')
     .populate('jobProviderId', 'companyName');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Error updating scam report:', error);
    res.status(500).json({ success: false, message: 'Error updating scam report' });
  }
});



// Debug routes - Add these to your server.js
app.get('/debug-admin', async (req, res) => {
  try {
    const Admin = require('./models/Admin');
    
    // Check if admin collection exists
    const adminCount = await Admin.countDocuments();
    const admin = await Admin.findOne({ email: 'admin@skillforce.com' });
    
    res.json({
      success: true,
      totalAdmins: adminCount,
      adminFound: admin ? 'YES' : 'NO',
      adminData: admin ? {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        isActive: admin.isActive,
        role: admin.role,
        hasPassword: admin.password ? 'YES' : 'NO'
      } : null
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

app.get('/create-admin', async (req, res) => {
  try {
    const Admin = require('./models/Admin');
    
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@skillforce.com' });
    if (existingAdmin) {
      return res.json({ 
        message: 'Admin already exists', 
        email: existingAdmin.email,
        username: existingAdmin.username 
      });
    }
    

    
    // Create new admin
    const newAdmin = new Admin({
      username: 'admin',
      email: 'admin@skillforce.com',
      password: 'admin123456',
      role: 'super-admin',
      isActive: true
    });
    
    await newAdmin.save();
    
    res.json({
      success: true,
      message: 'Admin created successfully!',
      credentials: {
        email: 'admin@skillforce.com',
        password: 'admin123'
      }
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});





















