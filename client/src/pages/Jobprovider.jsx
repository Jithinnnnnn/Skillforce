import React, { useState, useContext, createContext, useEffect } from 'react';
import './Jobprovider.css';

// Simple ThemeContext
const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

// Helper Icons
const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const initialJobs = [];

const JobProvider = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);

  // STATE MANAGEMENT
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [postedJobs, setPostedJobs] = useState(initialJobs);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  const [selectedJobApplicants, setSelectedJobApplicants] = useState([]);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [selectedJobTitle, setSelectedJobTitle] = useState('');
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const [authDetails, setAuthDetails] = useState({
    companyName: '',
    email: '',
    password: '',
  });

  const [jobDetails, setJobDetails] = useState({
    jobTitle: '',
    workRole: '',
    jobStartDate: '',
    jobEndDate: '',
    workStartTime: '',
    workEndTime: '17:00',
    location: '',
    companyName: '',
    employeesNeeded: '1',
    salaryType: 'daily',
    salaryAmount: '',
    languages: '',
    jobDescription: '',
    contactName: '',
    contactPhone: '',
    contactEmail: ''
  });

  const [errors, setErrors] = useState({});
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      const userData = JSON.parse(user);
      setCurrentUser(userData);
      setIsLoggedIn(true);
      loadUserJobs();
    }
  }, []);

  const loadUserJobs = async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user'));
      const response = await fetch(`http://localhost:5000/api/jobs/provider/${userData.userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setPostedJobs(data.data);
      }
    } catch (error) {
      console.log('Failed to load jobs:', error);
    }
  };

  const fetchJobApplicants = async (jobId, jobTitle) => {
    try {
      setLoadingApplicants(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/jobs/${jobId}/applicants`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSelectedJobApplicants(data.applications);
        setSelectedJobTitle(jobTitle);
        setShowApplicantsModal(true);
      } else {
        showFeedback('Failed to fetch applicants', 'error');
      }
    } catch (error) {
      console.error('Error fetching applicants:', error);
      showFeedback('Error fetching applicants', 'error');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      setUpdatingStatus(applicationId);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:5000/api/jobs/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
  
      const data = await response.json();
  
      if (data.success) {
        // Update the local state
        setSelectedJobApplicants(prevApplicants =>
          prevApplicants.map(app =>
            app._id === applicationId ? { ...app, status: newStatus } : app
          )
        );
        showFeedback('Status updated successfully', 'success');
      } else {
        showFeedback(data.message || 'Failed to update status', 'error');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      showFeedback('Error updating status', 'error');
    } finally {
      setUpdatingStatus(null);
    }
  };
  

  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    setAuthDetails(prev => ({ ...prev, [name]: value }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setJobDetails(prev => ({ ...prev, [name]: value }));
  };

  const handleLanguageChange = (e) => {
    setJobDetails(prev => ({ ...prev, languages: e.target.value }));
  };

  const showFeedback = (message, type) => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback({ message: '', type: '' }), 4000);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!jobDetails.jobTitle) newErrors.jobTitle = 'Job title is required.';
    if (!jobDetails.workRole) newErrors.workRole = 'Work role is required.';
    if (!jobDetails.jobStartDate) newErrors.jobStartDate = 'Start date is required.';
    if (!jobDetails.workStartTime) newErrors.workStartTime = 'Start time is required.';
    if (!jobDetails.location) newErrors.location = 'Location is required.';
    if (!jobDetails.employeesNeeded) newErrors.employeesNeeded = 'Number of employees is required.';
    if (parseInt(jobDetails.employeesNeeded) < 1) newErrors.employeesNeeded = 'Must need at least 1 employee.';
    if (!jobDetails.salaryAmount) newErrors.salaryAmount = 'Salary amount is required.';
    if (parseFloat(jobDetails.salaryAmount) < 0) newErrors.salaryAmount = 'Salary cannot be negative.';
    if (!jobDetails.jobDescription) newErrors.jobDescription = 'Job description is required.';
    if (!jobDetails.contactName) newErrors.contactName = 'Contact name is required.';

    if (jobDetails.jobStartDate && jobDetails.jobEndDate && new Date(jobDetails.jobEndDate) <= new Date(jobDetails.jobStartDate)) {
      newErrors.jobEndDate = 'End date must be after the start date.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!jobDetails.contactEmail) {
      newErrors.contactEmail = 'Contact email is required.';
    } else if (!emailRegex.test(jobDetails.contactEmail)) {
      newErrors.contactEmail = 'Invalid email format.';
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!jobDetails.contactPhone) {
      newErrors.contactPhone = 'Contact phone is required.';
    } else if (!phoneRegex.test(jobDetails.contactPhone)) {
      newErrors.contactPhone = 'Please enter a valid 10-digit phone number.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showFeedback('Please fix the errors in the form.', 'error');
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      const jobPayload = {
        ...jobDetails,
        companyName: currentUser?.companyName || 'N/A'
      };

      const response = await fetch('http://localhost:5000/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(jobPayload)
      });

      const data = await response.json();

      if (data.success) {
        setPostedJobs(prevJobs => [data.data, ...prevJobs]);
        showFeedback('Job posted successfully!', 'success');
        
        setJobDetails({
          jobTitle: '',
          workRole: '',
          jobStartDate: '',
          jobEndDate: '',
          workStartTime: '',
          workEndTime: '17:00',
          location: '',
          companyName: '',
          employeesNeeded: '1',
          salaryType: 'daily',
          salaryAmount: '',
          languages: '',
          jobDescription: '',
          contactName: '',
          contactPhone: '',
          contactEmail: ''
        });
        setErrors({});
      } else {
        showFeedback(data.message || 'Failed to post job', 'error');
      }
    } catch (error) {
      console.error('Job submission error:', error);
      showFeedback('Failed to post job. Please try again.', 'error');
    }

    setIsLoading(false);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!authDetails.email || !authDetails.password || (isRegistering && !authDetails.companyName)) {
      showFeedback('Please fill in all required fields.', 'error');
      return;
    }

    setIsLoading(true);

    try {
      let response;
      if (isRegistering) {
        response = await fetch('http://localhost:5000/api/jobprovider/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(authDetails)
        });
      } else {
        response = await fetch('http://localhost:5000/api/jobprovider/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authDetails.email, password: authDetails.password })
        });
      }

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data));
        setCurrentUser(data.data);
        setIsLoggedIn(true);
        showFeedback(`Welcome, ${data.data.companyName}!`, 'success');
        setAuthDetails({ companyName: '', email: '', password: '' });
        loadUserJobs();
      } else {
        showFeedback(data.message, 'error');
      }
    } catch (error) {
      showFeedback('Network error. Please try again.', 'error');
    }

    setIsLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setPostedJobs([]);
    setAuthDetails({ companyName: '', email: '', password: '' });
    showFeedback('You have been logged out.', 'success');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Invalid Date';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    try {
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch {
      return '';
    }
  };

  // RENDER
  if (!isLoggedIn) {
    return (
      <div className="jobprovider-page">
        <div className="auth-container">
          <div className="auth-card">
            <h2>{isRegistering ? 'Register as Job Provider' : 'Job Provider Login'}</h2>
            <p>{isRegistering ? 'Create an account to start posting jobs.' : 'Welcome back! Please log in.'}</p>

            {feedback.message && (
              <div className={`feedback ${feedback.type}`}>{feedback.message}</div>
            )}

            <form onSubmit={handleAuthSubmit}>
              {isRegistering && (
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    name="companyName"
                    value={authDetails.companyName}
                    onChange={handleAuthChange}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={authDetails.email}
                  onChange={handleAuthChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  name="password"
                  value={authDetails.password}
                  onChange={handleAuthChange}
                  required
                />
              </div>

              <button type="submit" className="submit-btn" disabled={isLoading}>
                {isLoading ? 'Processing...' : (isRegistering ? 'Register' : 'Login')}
              </button>
            </form>

            <p className="toggle-auth">
              {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button onClick={() => setIsRegistering(!isRegistering)}>
                {isRegistering ? 'Login' : 'Register'}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // LOGGED IN VIEW
  return (
    <div className="jobprovider-page">
      <header className="dashboard-header">
        <div className="header-left">
          
          <p className="dashboard-header" style={{ textAlign: "center" }} >
          <h2>Welcome, {currentUser?.companyName}!</h2>
            </p>
        </div>
        <div className="header-actions">
          <button onClick={handleLogout} className="logout-btn">
            <LogoutIcon /> Logout
          </button>
        </div>
      </header>

      {feedback.message && (
        <div className={`feedback ${feedback.type}`}>{feedback.message}</div>
      )}

      <div className="dashboard-content">
        <section className="post-job-section">
          <h2>Post a New Job</h2>
          <form onSubmit={handleJobSubmit} className="job-form">
            <div className="form-row">
              <div className="form-group">
                <label>Job Title *</label>
                <input
                  type="text"
                  name="jobTitle"
                  value={jobDetails.jobTitle}
                  onChange={handleInputChange}
                  required
                />
                {errors.jobTitle && <p className="error-text">{errors.jobTitle}</p>}
              </div>

              <div className="form-group">
                <label>Work Role *</label>
                <input
                  type="text"
                  name="workRole"
                  value={jobDetails.workRole}
                  onChange={handleInputChange}
                  required
                />
                {errors.workRole && <p className="error-text">{errors.workRole}</p>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Start Date *</label>
                <input
                  type="date"
                  name="jobStartDate"
                  value={jobDetails.jobStartDate}
                  onChange={handleInputChange}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
                {errors.jobStartDate && <p className="error-text">{errors.jobStartDate}</p>}
              </div>

              <div className="form-group">
                <label>End Date (Optional)</label>
                <input
                  type="date"
                  name="jobEndDate"
                  value={jobDetails.jobEndDate}
                  onChange={handleInputChange}
                  min={jobDetails.jobStartDate || new Date().toISOString().split('T')[0]}
                />
                {errors.jobEndDate && <p className="error-text">{errors.jobEndDate}</p>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Start Time *</label>
                <input
                  type="time"
                  name="workStartTime"
                  value={jobDetails.workStartTime}
                  onChange={handleInputChange}
                  required
                />
                {errors.workStartTime && <p className="error-text">{errors.workStartTime}</p>}
              </div>

              <div className="form-group">
                <label>End Time (Optional)</label>
                <input
                  type="time"
                  name="workEndTime"
                  value={jobDetails.workEndTime}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                value={jobDetails.location}
                onChange={handleInputChange}
                required
              />
              {errors.location && <p className="error-text">{errors.location}</p>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Employees Needed *</label>
                <input
                  type="number"
                  name="employeesNeeded"
                  value={jobDetails.employeesNeeded}
                  onChange={handleInputChange}
                  min="1"
                  required
                />
                {errors.employeesNeeded && <p className="error-text">{errors.employeesNeeded}</p>}
              </div>

              <div className="form-group">
                <label>Salary Type *</label>
                <select name="salaryType" value={jobDetails.salaryType} onChange={handleInputChange}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div className="form-group">
                <label>Salary Amount *</label>
                <input
                  type="number"
                  name="salaryAmount"
                  value={jobDetails.salaryAmount}
                  onChange={handleInputChange}
                  min="100"
                  required
                />
                {errors.salaryAmount && <p className="error-text">{errors.salaryAmount}</p>}
              </div>
            </div>

            <div className="form-group">
              <label>Languages (comma separated)</label>
              <input
                type="text"
                name="languages"
                value={jobDetails.languages}
                onChange={handleLanguageChange}
                placeholder="e.g., English, Hindi, Kannada"
              />
            </div>

            <div className="form-group">
              <label>Job Description *</label>
              <textarea
                name="jobDescription"
                value={jobDetails.jobDescription}
                onChange={handleInputChange}
                rows="4"
                required
              />
              {errors.jobDescription && <p className="error-text">{errors.jobDescription}</p>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Contact Name *</label>
                <input
                  type="text"
                  name="contactName"
                  value={jobDetails.contactName}
                  onChange={handleInputChange}
                  required
                />
                {errors.contactName && <p className="error-text">{errors.contactName}</p>}
              </div>

              <div className="form-group">
                <label>Contact Phone *</label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={jobDetails.contactPhone}
                  onChange={handleInputChange}
                  required
                />
                {errors.contactPhone && <p className="error-text">{errors.contactPhone}</p>}
              </div>

              <div className="form-group">
                <label>Contact Email *</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={jobDetails.contactEmail}
                  onChange={handleInputChange}
                  required
                />
                {errors.contactEmail && <p className="error-text">{errors.contactEmail}</p>}
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? 'Posting...' : 'Post Job'}
            </button>
          </form>
        </section>

        <section className="posted-jobs-section">
          <h2>Your Posted Jobs ({postedJobs.length})</h2>

          {postedJobs.length === 0 ? (
            <p className="no-jobs">You haven't posted any jobs yet. Use the form to get started!</p>
          ) : (
            <div className="jobs-grid">
              {postedJobs.map((job) => (
                <div key={job._id} className="job-card">
                  <div className="job-card-header">
                    <h3>{job.jobTitle}</h3>
                    <span className="work-role-badge">{job.workRole}</span>
                  </div>

                  <div className="job-card-body">
                    <p><strong>Location:</strong> {job.location}</p>
                    <p><strong>Date:</strong> {formatDate(job.jobStartDate)}</p>
                    <p><strong>Time:</strong> {formatTime(job.workStartTime)}</p>
                    <p><strong>Salary:</strong> ₹{job.salaryAmount}/{job.salaryType}</p>
                    <p><strong>Positions Available:</strong> 
                      <span className={`positions-badge ${job.employeesNeeded === 0 ? 'full' : ''}`}>
                        {job.employeesNeeded}
                      </span>
                    </p>
                    <p><strong>Languages:</strong> {job.languages || 'N/A'}</p>
                  </div>

                  <div className="job-card-description">
                    <strong>Description:</strong>
                    <p>{job.jobDescription}</p>
                  </div>

                  <div className="job-card-actions">
                    <button
                      onClick={() => fetchJobApplicants(job._id, job.jobTitle)}
                      className="view-applicants-btn"
                      disabled={loadingApplicants}
                    >
                      <UsersIcon /> View Applicants
                    </button>
                  </div>

                  <div className="job-card-footer">
                    <small>Posted: {formatDate(job.createdAt)}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Applicants Modal */}
      {/* Applicants Modal - UPDATED WITH STATUS CONTROLS */}
{showApplicantsModal && (
  <div className="modal-overlay" onClick={() => setShowApplicantsModal(false)}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h3>Applicants for: {selectedJobTitle}</h3>
        <button onClick={() => setShowApplicantsModal(false)} className="close-modal-btn">
          <CloseIcon />
        </button>
      </div>

      <div className="modal-body">
        <p className="applicants-count">
          Total Applications: <strong>{selectedJobApplicants.length}</strong>
        </p>

        {selectedJobApplicants.length === 0 ? (
          <p className="no-applicants">No applications received for this job yet.</p>
        ) : (
          <div className="applicants-list">
            {selectedJobApplicants.map((app) => (
              <div key={app._id} className="applicant-card">
                <div className="applicant-header">
                  <h4>{app.jobSeekerId?.name || 'N/A'}</h4>
                  <span className={`status-badge ${app.status}`}>{app.status}</span>
                </div>
                
                <div className="applicant-details">
                  <p><strong>Email:</strong> {app.jobSeekerId?.email || 'N/A'}</p>
                  <p><strong>Age:</strong> {app.jobSeekerId?.age || 'N/A'}</p>
                  <p><strong>Gender:</strong> {app.jobSeekerId?.sex || 'N/A'}</p>
                  <p><strong>Applied On:</strong> {formatDate(app.appliedAt)}</p>
                </div>

                {/* NEW: Status Update Controls */}
                <div className="status-controls">
                  <label className="status-label">Update Status:</label>
                  <div className="status-options">
                    <label className={`status-option ${app.status === 'pending' ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name={`status-${app._id}`}
                        value="pending"
                        checked={app.status === 'pending'}
                        onChange={() => handleStatusUpdate(app._id, 'pending')}
                        disabled={updatingStatus === app._id}
                      />
                      <span className="status-radio-label">
                        <span className="radio-icon pending"></span>
                        Pending
                      </span>
                    </label>

                    <label className={`status-option ${app.status === 'accepted' ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name={`status-${app._id}`}
                        value="accepted"
                        checked={app.status === 'accepted'}
                        onChange={() => handleStatusUpdate(app._id, 'accepted')}
                        disabled={updatingStatus === app._id}
                      />
                      <span className="status-radio-label">
                        <span className="radio-icon accepted"></span>
                        Accepted
                      </span>
                    </label>

                    <label className={`status-option ${app.status === 'rejected' ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name={`status-${app._id}`}
                        value="rejected"
                        checked={app.status === 'rejected'}
                        onChange={() => handleStatusUpdate(app._id, 'rejected')}
                        disabled={updatingStatus === app._id}
                      />
                      <span className="status-radio-label">
                        <span className="radio-icon rejected"></span>
                        Rejected
                      </span>
                    </label>
                  </div>
                  {updatingStatus === app._id && (
                    <span className="updating-text">Updating...</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default JobProvider;
