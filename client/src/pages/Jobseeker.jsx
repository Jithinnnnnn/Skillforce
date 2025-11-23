import React, { useState, useEffect } from 'react';
import './Jobseeker.css';

const Jobseeker = () => {
  // Existing state management
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add this error message
const [showErrorModal, setShowErrorModal] = useState(false);
const [errorModalMessage, setErrorModalMessage] = useState('');

  // New state for scam reporting
  const [reportedJobs, setReportedJobs] = useState(new Set());
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportingJob, setReportingJob] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [reportLoading, setReportLoading] = useState(false);

  // Existing form states
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  });

  // Register form with aadhaarNumber field
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    aadhaarNumber: '',
    age: '',
    password: '',
    sex: 'male'
  });

  // Check authentication on component mount
  useEffect(() => {
    const token = localStorage.getItem('jobseekerToken');
    const user = localStorage.getItem('jobseekerUser');
    
    if (token && user) {
      setIsAuthenticated(true);
      setCurrentUser(JSON.parse(user));
      fetchJobs();
      fetchAppliedJobs();
      fetchReportedJobs();
    }
  }, []);

  // API base URL
  const API_BASE = 'http://localhost:5000/api';

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // Authentication functions
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/jobseeker/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('jobseekerToken', data.token);
        localStorage.setItem('jobseekerUser', JSON.stringify(data.jobSeeker));
        setIsAuthenticated(true);
        setCurrentUser(data.jobSeeker);
        setSuccess('Login successful!');
        fetchJobs();
        fetchAppliedJobs();
        fetchReportedJobs();
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle registration with Aadhaar validation
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Client-side Aadhaar validation
    const cleanedAadhaar = registerForm.aadhaarNumber.replace(/\s+/g, '');
    if (!/^\d{12}$/.test(cleanedAadhaar)) {
      setError('Aadhaar number must be exactly 12 digits');
      setLoading(false);
      return;
    }

    try {
      // Clean the Aadhaar number before sending
      const submissionData = {
        ...registerForm,
        aadhaarNumber: cleanedAadhaar
      };

      const response = await fetch(`${API_BASE}/jobseeker/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('jobseekerToken', data.token);
        localStorage.setItem('jobseekerUser', JSON.stringify(data.jobSeeker));
        setIsAuthenticated(true);
        setCurrentUser(data.jobSeeker);
        setSuccess('Registration successful!');
        fetchJobs();
        fetchAppliedJobs();
        fetchReportedJobs();
      } else {
        setError(data.message || data.errors?.join(', ') || 'Registration failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jobseekerToken');
    localStorage.removeItem('jobseekerUser');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setJobs([]);
    setAppliedJobs([]);
    setReportedJobs(new Set());
    setSuccess('Logged out successfully!');
  };

  // Job functions
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/jobs/all`);
      const data = await response.json();

      if (data.success) {
        setJobs(data.jobs);
      } else {
        setError('Failed to fetch jobs');
      }
    } catch (error) {
      setError('Error fetching jobs');
      console.error('Fetch jobs error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppliedJobs = async () => {
    try {
      const token = localStorage.getItem('jobseekerToken');
      const response = await fetch(`${API_BASE}/jobseeker/applications`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.success) {
        setAppliedJobs(data.applications);
      }
    } catch (error) {
      console.error('Fetch applied jobs error:', error);
    }
  };

  const handleApplyJob = async (jobId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('jobseekerToken');
      
      console.log('🔍 Applying for job:', jobId);
      console.log('🔍 Token:', token ? 'Present' : 'Missing');
  
      const response = await fetch(`${API_BASE}/jobs/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId }),
      });
  
      console.log('🔍 Response status:', response.status);
      const data = await response.json();
      console.log('🔍 Response data:', data);
  
      if (data.success) {
        setSuccess('Application submitted successfully!');
        fetchJobs();
        fetchAppliedJobs();
      } else {
        // ✅ Simple alert for schedule conflicts
        if (data.message.includes('schedule conflict') || data.message.includes('conflicting job')) {
          alert('⚠️ You cannot apply for two jobs on the same date! Please cancel your other application first.');
        } else {
          alert(data.message || 'Failed to submit application');
        }
      }
      
    } catch (error) {
      setError('Error submitting application');
      console.error('❌ Apply job error details:', error);
      console.error('❌ Error message:', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  

  // Scam reporting functions
  const fetchReportedJobs = async () => {
    try {
      const token = localStorage.getItem('jobseekerToken');
      const response = await fetch(`${API_BASE}/scam-reports/my-reports`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.success) {
        const reportedJobIds = new Set(data.reports.map(report => report.jobId._id));
        setReportedJobs(reportedJobIds);
      }
    } catch (error) {
      console.error('Error fetching reported jobs:', error);
    }
  };

  const handleReportScam = (job) => {
    console.log('🚨 Report Scam clicked for job:', job);
    console.log('🚨 Setting reportingJob:', job);
    console.log('🚨 Current showReportModal:', showReportModal);
    
    setReportingJob(job);
    setReportReason('');
    setShowReportModal(true);
    
    console.log('🚨 Modal should now be visible');
  };
  


  const submitReport = async () => {
    if (!reportReason.trim()) {
      setError('Please provide a reason for reporting');
      return;
    }
  
    if (reportReason.trim().length < 10) {
      setError('Please provide a detailed reason (minimum 10 characters)');
      return;
    }
  
    try {
      setReportLoading(true);
      const token = localStorage.getItem('jobseekerToken');
      
      console.log('🚨 Submitting scam report:', {
        jobId: reportingJob._id,
        reason: reportReason,
        token: token ? 'Present' : 'Missing'
      });
  
      const response = await fetch(`${API_BASE}/scam-reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          jobId: reportingJob._id,
          reason: reportReason
        }),
      });
  
      console.log('🔍 Response status:', response.status);
      const data = await response.json();
      console.log('🔍 Response data:', data);
  
      if (data.success) {
        setSuccess('Report submitted successfully');
        setReportedJobs(prev => new Set([...prev, reportingJob._id]));
        setShowReportModal(false);
        setReportingJob(null);
        setReportReason('');
        // ✅ Refresh reported jobs list
        fetchReportedJobs();
      } else {
        console.error('❌ Report submission failed:', data);
        setError(data.message || 'Failed to submit report');
      }
    } catch (error) {
      console.error('❌ Report submission error:', error);
      setError('Error submitting report. Please try again.');
    } finally {
      setReportLoading(false);
    }
  };
  

  const cancelReport = () => {
    setShowReportModal(false);
    setReportingJob(null);
    setReportReason('');
  };

  // FIXED Helper Functions with null/undefined checks
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    try {
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch (error) {
      return 'Invalid Time';
    }
  };

  const isJobApplied = (jobId) => {
    return appliedJobs.some(app => app.jobId._id === jobId);
  };

  const isJobReported = (jobId) => {
    return reportedJobs.has(jobId);
  };

  // Render Authentication Forms
  if (!isAuthenticated) {
    return (
      <div className="jobseeker-container">
        <div className="auth-container">
          <div className="auth-wrapper">
            <div className="auth-card">
              <div className="auth-header">
                <h2>{showLogin ? 'Job Seeker Login' : 'Job Seeker Registration'}</h2>
                <p>
                  {showLogin 
                    ? 'Welcome back! Please sign in to your account.' 
                    : 'Create your account to start finding jobs.'}
                </p>
              </div>

              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}

              {showLogin ? (
                <form onSubmit={handleLogin} className="auth-form">
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                      required
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                      required
                      placeholder="Enter your password"
                    />
                  </div>

                  <button type="submit" className="auth-btn" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                  </button>

                  <div className="auth-switch">
                    <p>
                      Don't have an account?{' '}
                      <button 
                        type="button" 
                        onClick={() => setShowLogin(false)} 
                        className="switch-btn"
                      >
                        Register here
                      </button>
                    </p>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="auth-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input
                        type="text"
                        value={registerForm.name}
                        onChange={(e) => setRegisterForm({...registerForm, name: e.target.value})}
                        required
                        placeholder="Enter your name"
                      />
                    </div>

                    <div className="form-group">
                      <label>Age</label>
                      <input
                        type="number"
                        value={registerForm.age}
                        onChange={(e) => setRegisterForm({...registerForm, age: e.target.value})}
                        required
                        min="18"
                        max="65"
                        placeholder="Enter your age"
                      />
                    </div>
                  </div>


                  {/* Aadhaar Number Field */}
                  <div className="form-group">
                    <label>Aadhaar Number</label>
                    <input
                      type="text"
                      value={registerForm.aadhaarNumber}
                      onChange={(e) => setRegisterForm({...registerForm, aadhaarNumber: e.target.value})}
                      required
                      placeholder="Enter 12-digit Aadhaar number"
                      maxLength="12"
                      pattern="\d{12}"
                    />
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                      required
                      placeholder="Enter your email"
                    />
                  </div>


                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                      required
                      minLength="6"
                      placeholder="Minimum 6 characters"
                    />
                  </div>

                  <div className="form-group">
                    <label>Gender</label>
                    <select
                      value={registerForm.sex}
                      onChange={(e) => setRegisterForm({...registerForm, sex: e.target.value})}
                      required
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>

                  <button type="submit" className="auth-btn" disabled={loading}>
                    {loading ? 'Registering...' : 'Register'}
                  </button>

                  <div className="auth-switch">
                    <p>
                      Already have an account?{' '}
                      <button 
                        type="button" 
                        onClick={() => setShowLogin(true)} 
                        className="switch-btn"
                      >
                        Login here
                      </button>
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard View - FIXED with proper field names
  return (
    <div className="jobseeker-container">
      <div className="dashboard-header">
        <div className="header-content">
          <div className="welcome-section">
            <h1>Welcome, {currentUser?.name}!</h1>
            <p>Find your perfect job opportunity</p>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="jobs-section">
          <div className="section-header">
            <h2>Available Jobs</h2>
            <button onClick={fetchJobs} disabled={loading} className="refresh-btn">
              {loading ? 'Refreshing...' : 'Refresh Jobs'}
            </button>
          </div>

          {loading && <div className="loading">Loading jobs...</div>}

          {!loading && jobs.length === 0 && (
            <div className="no-jobs">
              <p>No jobs available at the moment. Check back later!</p>
            </div>
          )}

          <div className="jobs-grid">
            {jobs.map((job) => (
              <div key={job._id} className="job-card">
                <div className="job-header">
                  <h3>{job.jobTitle}</h3>
                  <span className="work-role">{job.workRole}</span>
                </div>

                <div className="job-details">
                  <div className="detail-item">
                    <strong>Company:</strong> {job.providerId?.companyName || job.companyName || 'N/A'}
                  </div>
                  <div className="detail-item">
                    <strong>Location:</strong> {job.location || 'N/A'}
                  </div>
                  <div className="detail-item">
                    <strong>Salary:</strong> ₹{job.salaryAmount || 0}
                    <span className="salary-type">/{job.salaryType || 'month'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Date:</strong> {formatDate(job.jobStartDate || job.workDate)}
                  </div>
                  <div className="detail-item">
                    <strong>Time:</strong> {formatTime(job.workStartTime || job.workTime)}
                  </div>
                  <div className="detail-item">
                    <strong>Vacancies:</strong>
                    <span className={`vacancy-count ${(job.employeesNeeded || job.vacanciesAvailable || 0) <= 2 ? 'low' : ''}`}>
                      {job.employeesNeeded || job.vacanciesAvailable || 0}
                    </span>
                  </div>
                </div>

                <div className="job-description">
                  <strong>Description:</strong>
                  <p>{job.jobDescription || 'No description available'}</p>
                </div>

                <div className="job-actions">
                  {isJobApplied(job._id) ? (
                    <button className="applied-btn" disabled>
                      Already Applied
                    </button>
                  ) : (job.employeesNeeded || job.vacanciesAvailable || 0) === 0 ? (
                    <button className="full-btn" disabled>
                      Position Filled
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleApplyJob(job._id)} 
                      className="apply-btn"
                      disabled={loading}
                    >
                      {loading ? 'Applying...' : 'Apply Now'}
                    </button>
                  )}

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.location || '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="location-btn"
                  >
                    View Location
                  </a>

                  <button
                    onClick={() => handleReportScam(job)}
                    className={`report-btn ${isJobReported(job._id) ? 'reported' : ''}`}
                    disabled={isJobReported(job._id)}
                  >
                    {isJobReported(job._id) ? 'Reported' : 'Report Scam'}
                  </button>
                </div>

                <div className="provider-info">
                  <small>Posted by: {job.providerId?.companyName || job.companyName || 'Unknown'}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="applied-jobs-section">
          <div className="section-header">
            <h2>Your Applications</h2>
          </div>

          {appliedJobs.length === 0 ? (
            <div className="no-jobs">
              <p>You haven't applied for any jobs yet.</p>
            </div>
          ) : (
            <div className="applied-jobs-list">
              {appliedJobs.map((application) => (
                <div key={application._id} className="applied-job-card">
                  <div className="applied-job-header">
                    <h4>{application.jobId?.jobTitle || 'Job Title N/A'}</h4>
                    <span className={`status-badge ${application.status}`}>
                      {application.status}
                    </span>
                  </div>
                  <div className="applied-job-details">
                    <p><strong>Work Role:</strong> {application.jobId?.workRole || 'N/A'}</p>
                    <p><strong>Location:</strong> {application.jobId?.location || 'N/A'}</p>
                    <p><strong>Applied On:</strong> {formatDate(application.appliedAt)}</p>
                    <p><strong>Salary:</strong> ₹{application.jobId?.salaryAmount || 0}/{application.jobId?.salaryType || 'month'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Scam Report Modal */}
{/* Error Modal for Application Issues */}
{/* Scam Report Modal */}
{showReportModal && reportingJob && (
  <div className="modal-overlay" onClick={cancelReport}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <h3>🚨 Report Scam Job</h3>
      
      <div className="report-job-details">
        <p><strong>Job:</strong> {reportingJob.jobTitle}</p>
        <p><strong>Company:</strong> {reportingJob.providerId?.companyName || 'N/A'}</p>
        <p><strong>Location:</strong> {reportingJob.location}</p>
      </div>

      <div className="form-group">
        <label htmlFor="reportReason">
          Reason for Reporting <span className="required">*</span>
        </label>
        <textarea
          id="reportReason"
          value={reportReason}
          onChange={(e) => setReportReason(e.target.value)}
          placeholder="Please provide detailed information about why you're reporting this job (minimum 10 characters)"
          rows="5"
          className="report-textarea"
          disabled={reportLoading}
        />
        <div className="character-count">
          {reportReason.length} / 1000 characters
          {reportReason.length < 10 && reportReason.length > 0 && (
            <span className="error-text"> (Minimum 10 characters required)</span>
          )}
        </div>
      </div>

      <div className="modal-actions">
        <button 
          onClick={cancelReport} 
          className="cancel-button"
          disabled={reportLoading}
        >
          Cancel
        </button>
        <button 
          onClick={submitReport} 
          className="submit-button"
          disabled={reportLoading || reportReason.trim().length < 10}
        >
          {reportLoading ? 'Submitting...' : 'Submit Report'}
        </button>
      </div>
    </div>
  </div>
)}



    </div>
  );
};

export default Jobseeker;
