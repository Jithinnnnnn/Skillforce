import React, { useState, useEffect } from 'react';
import './Admin.css';

const Admin = () => {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  // Navigation state
  const [activeSection, setActiveSection] = useState('dashboard');
  
  // Dashboard data
  const [dashboardStats, setDashboardStats] = useState({});
  
  // Data management states
  const [jobSeekers, setJobSeekers] = useState([]);
  const [jobProviders, setJobProviders] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [scamReports, setScamReports] = useState([]);
  
  // Pagination and filtering states
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  
  // Toast notification state
  const [toast, setToast] = useState({ show: false, message: '', type: '' });

  const API_BASE = 'http://localhost:5000/api';

  // Check authentication on component mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsLoggedIn(true);
      fetchDashboardData();
    }
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('adminTheme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    }
  }, []);

  // API Helper Functions
  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
  });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const handleApiError = (error) => {
    console.error('API Error:', error);
    if (error.message.includes('401') || error.message.includes('403')) {
      handleLogout();
      showToast('Session expired. Please login again.', 'error');
    }
  };


  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('adminTheme', newTheme ? 'dark' : 'light');
  };

  
  // Authentication Functions
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');

    try {
      const response = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        setIsLoggedIn(true);
        showToast('Login successful!');
        fetchDashboardData();
      } else {
        setLoginError(data.message || 'Login failed');
      }
    } catch (error) {
      setLoginError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setActiveSection('dashboard');
    setLoginForm({ email: '', password: '' });
    showToast('Logged out successfully');
  };

  // Data Fetching Functions
  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/dashboard`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setDashboardStats(data.data);
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  const fetchJobSeekers = async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE}/admin/jobseekers?page=${page}&limit=${pagination.limit}&search=${search}`,
        { headers: getAuthHeaders() }
      );
      const data = await response.json();
      if (data.success) {
        setJobSeekers(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobProviders = async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE}/admin/jobproviders?page=${page}&limit=${pagination.limit}&search=${search}`,
        { headers: getAuthHeaders() }
      );
      const data = await response.json();
      if (data.success) {
        setJobProviders(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async (page = 1, search = '', status = '') => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE}/admin/jobs?page=${page}&limit=${pagination.limit}&search=${search}&status=${status}`,
        { headers: getAuthHeaders() }
      );
      const data = await response.json();
      if (data.success) {
        setJobs(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbacks = async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE}/admin/feedbacks?page=${page}&limit=${pagination.limit}&search=${search}`,
        { headers: getAuthHeaders() }
      );
      const data = await response.json();
      if (data.success) {
        setFeedbacks(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchScamReports = async (page = 1, status = '') => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE}/admin/scam-reports?page=${page}&limit=${pagination.limit}&status=${status}`,
        { headers: getAuthHeaders() }
      );
      const data = await response.json();
      if (data.success) {
        setScamReports(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  // CRUD Operations
  const handleDelete = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
      return;
    }

    try {
      const endpoints = {
        jobseeker: `/admin/jobseekers/${id}`,
        jobprovider: `/admin/jobproviders/${id}`,
        job: `/admin/jobs/${id}`,
        feedback: `/admin/feedbacks/${id}`,
        scamreport: `/admin/scam-reports/${id}`
      };

      const response = await fetch(`${API_BASE}${endpoints[type]}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      const data = await response.json();
      if (data.success) {
        showToast('Item deleted successfully');
        // Refresh the current section data
        handleSectionChange(activeSection);
      } else {
        showToast(data.message || 'Delete failed', 'error');
      }
    } catch (error) {
      handleApiError(error);
      showToast('Delete failed', 'error');
    }
  };

  const handleUpdateJobSeeker = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/jobseekers/${selectedItem._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(editForm)
      });

      const data = await response.json();
      if (data.success) {
        showToast('Job seeker updated successfully');
        setShowModal(false);
        fetchJobSeekers(pagination.page, searchTerm);
      } else {
        showToast(data.message || 'Update failed', 'error');
      }
    } catch (error) {
      handleApiError(error);
      showToast('Update failed', 'error');
    }
  };

  const handleUpdateScamReportStatus = async (reportId, status) => {
    try {
      const response = await fetch(`${API_BASE}/admin/scam-reports/${reportId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
      });

      const data = await response.json();
      if (data.success) {
        showToast('Report status updated successfully');
        fetchScamReports(pagination.page, filterStatus);
      } else {
        showToast(data.message || 'Update failed', 'error');
      }
    } catch (error) {
      handleApiError(error);
      showToast('Update failed', 'error');
    }
  };

  // Event Handlers
  const handleSectionChange = (section) => {
    setActiveSection(section);
    setSearchTerm('');
    setFilterStatus('');
    setPagination(prev => ({ ...prev, page: 1 }));
    
    // Fetch data based on section
    switch (section) {
      case 'jobseekers':
        fetchJobSeekers();
        break;
      case 'jobproviders':
        fetchJobProviders();
        break;
      case 'jobs':
        fetchJobs();
        break;
      case 'feedbacks':
        fetchFeedbacks();
        break;
      case 'scamreports':
        fetchScamReports();
        break;
      default:
        fetchDashboardData();
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const page = 1;
    switch (activeSection) {
      case 'jobseekers':
        fetchJobSeekers(page, searchTerm);
        break;
      case 'jobproviders':
        fetchJobProviders(page, searchTerm);
        break;
      case 'jobs':
        fetchJobs(page, searchTerm, filterStatus);
        break;
      case 'feedbacks':
        fetchFeedbacks(page, searchTerm);
        break;
    }
  };

  const handlePageChange = (newPage) => {
    switch (activeSection) {
      case 'jobseekers':
        fetchJobSeekers(newPage, searchTerm);
        break;
      case 'jobproviders':
        fetchJobProviders(newPage, searchTerm);
        break;
      case 'jobs':
        fetchJobs(newPage, searchTerm, filterStatus);
        break;
      case 'feedbacks':
        fetchFeedbacks(newPage, searchTerm);
        break;
      case 'scamreports':
        fetchScamReports(newPage, filterStatus);
        break;
    }
  };

  const openEditModal = (type, item) => {
    setModalType(type);
    setSelectedItem(item);
    setEditForm(item);
    setShowModal(true);
  };

  // Login Form Component
  if (!isLoggedIn) {
    return (
      <div className="admin-login-container">
        <div className="admin-login-box">
          <h1>SkillForce Admin Panel</h1>
          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                required
                placeholder="Enter admin email"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                required
                placeholder="Enter password"
              />
            </div>
            {loginError && <div className="error-message">{loginError}</div>}
            <button type="submit" disabled={loading} className="login-btn">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Main Admin Panel Component
  return (
    <div className="admin-panel">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="admin-header">
        <h1>SkillForce Admin Panel</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>

      {/* Navigation */}
      <div className="admin-nav">
        <button 
          className={activeSection === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => handleSectionChange('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={activeSection === 'jobseekers' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => handleSectionChange('jobseekers')}
        >
          Job Seekers
        </button>
        <button 
          className={activeSection === 'jobproviders' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => handleSectionChange('jobproviders')}
        >
          Job Providers
        </button>
        <button 
          className={activeSection === 'jobs' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => handleSectionChange('jobs')}
        >
          Jobs
        </button>
        <button 
          className={activeSection === 'feedbacks' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => handleSectionChange('feedbacks')}
        >
          Feedbacks
        </button>
        <button 
          className={activeSection === 'scamreports' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => handleSectionChange('scamreports')}
        >
          Scam Reports
        </button>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {/* Dashboard Section */}
        {activeSection === 'dashboard' && (
          <div className="dashboard-section">
            <h2>Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Job Seekers</h3>
                <div className="stat-number">{dashboardStats.totalJobSeekers || 0}</div>
              </div>
              <div className="stat-card">
                <h3>Job Providers</h3>
                <div className="stat-number">{dashboardStats.totalJobProviders || 0}</div>
              </div>
              <div className="stat-card">
                <h3>Total Jobs</h3>
                <div className="stat-number">{dashboardStats.totalJobs || 0}</div>
              </div>
              <div className="stat-card">
                <h3>Active Jobs</h3>
                <div className="stat-number">{dashboardStats.activeJobs || 0}</div>
              </div>
        
              <div className="stat-card">
                <h3>Feedbacks</h3>
                <div className="stat-number">{dashboardStats.totalFeedbacks || 0}</div>
              </div>
              <div className="stat-card">
                <h3>Scam Reports</h3>
                <div className="stat-number">{dashboardStats.totalScamReports || 0}</div>
              </div>
            </div>
          </div>
        )}

        {/* Job Seekers Section */}
        {activeSection === 'jobseekers' && (
          <div className="management-section">
            <h2>Job Seekers Management</h2>
            
            <div className="section-controls">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <button type="submit" className="search-btn">Search</button>
              </form>
            </div>

            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Aadhaar Number</th>
                    <th>Registration Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                 
                {jobSeekers.map((seeker) => (
    <tr key={seeker._id}>
      <td>{seeker.name}</td>
      <td>{seeker.email}</td>
      <td>{seeker.age}</td>
      <td>{seeker.sex}</td>
      <td>{seeker.aadhaarNumber}</td>
      <td>{new Date(seeker.createdAt).toLocaleDateString()}</td>
      <td className="actions-cell">
        <button 
          onClick={() => openEditModal('jobseeker', seeker)} 
          className="action-btn edit-btn"
        >
          Edit
        </button>
        <button 
          onClick={() => handleDelete('jobseeker', seeker._id)} 
          className="action-btn delete-btn"
        >
          Delete
        </button>
      </td>
    </tr>
  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="page-btn"
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="page-btn"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Job Providers Section */}
        {activeSection === 'jobproviders' && (
          <div className="management-section">
            <h2>Job Providers Management</h2>
            
            <div className="section-controls">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  placeholder="Search by company name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <button type="submit" className="search-btn">Search</button>
              </form>
            </div>

            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Company Name</th>
                    <th>Email</th>
                    <th>Job Count</th>
                    <th>Registration Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobProviders.map(provider => (
                    <tr key={provider._id}>
                      <td>{provider.companyName}</td>
                      <td>{provider.email}</td>
                      <td>{provider.jobCount}</td>
                      <td>{new Date(provider.createdAt).toLocaleDateString()}</td>
                      <td className="actions-cell">
                        <button 
                          onClick={() => handleDelete('jobprovider', provider._id)}
                          className="action-btn delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="page-btn"
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="page-btn"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Jobs Section */}
        {activeSection === 'jobs' && (
          <div className="management-section">
            <h2>Jobs Management</h2>
            
            <div className="section-controls">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  placeholder="Search by job title or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    fetchJobs(1, searchTerm, e.target.value);
                  }}
                  className="filter-select"
                >
                  <option value="">All Jobs</option>
                  <option value="active">Active Jobs</option>
                  <option value="filled">Filled Jobs</option>
                </select>
                <button type="submit" className="search-btn">Search</button>
              </form>
            </div>

            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Employees Needed</th>
                    <th>Salary</th>
                    <th>Posted Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(job => (
                    <tr key={job._id}>
                      <td>{job.jobTitle}</td>
                      <td>{job.providerId?.companyName || 'N/A'}</td>
                      <td>{job.location}</td>
                      <td>{job.employeesNeeded}</td>
                      <td>{job.salaryType === 'fixed' ? `₹${job.salaryAmount}` : job.salaryAmount}</td>
                      <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                      <td className="actions-cell">
                        <button 
                          onClick={() => handleDelete('job', job._id)}
                          className="action-btn delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="page-btn"
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="page-btn"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Feedbacks Section */}
        {activeSection === 'feedbacks' && (
          <div className="management-section">
            <h2>Feedbacks Management</h2>
            
            <div className="section-controls">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  placeholder="Search feedbacks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <button type="submit" className="search-btn">Search</button>
              </form>
            </div>

            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {feedbacks.map(feedback => (
                    <tr key={feedback._id}>
                      <td>{feedback.name}</td>
                      <td>{feedback.email}</td>
                      <td className="message-cell">{feedback.message}</td>
                      <td>{new Date(feedback.createdAt).toLocaleDateString()}</td>
                      <td className="actions-cell">
                        <button 
                          onClick={() => handleDelete('feedback', feedback._id)}
                          className="action-btn delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="page-btn"
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="page-btn"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Scam Reports Section */}
        {activeSection === 'scamreports' && (
          <div className="management-section">
            <h2>Scam Reports Management</h2>
            
            <div className="section-controls">
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  fetchScamReports(1, e.target.value);
                }}
                className="filter-select"
              >
                <option value="">All Reports</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </div>

            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reporter</th>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Reported Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {scamReports.map(report => (
                    <tr key={report._id}>
                      <td>{report.reportedBy?.name || 'N/A'}</td>
                      <td>{report.jobId?.jobTitle || 'N/A'}</td>
                      <td>{report.jobProviderId?.companyName || 'N/A'}</td>
                      <td className="reason-cell">{report.reason}</td>
                      <td>
                        <select
                          value={report.status}
                          onChange={(e) => handleUpdateScamReportStatus(report._id, e.target.value)}
                          className="status-select"
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="resolved">Resolved</option>
                          <option value="dismissed">Dismissed</option>
                        </select>
                      </td>
                      <td>{new Date(report.reportedAt).toLocaleDateString()}</td>
                      <td className="actions-cell">
                        <button 
                          onClick={() => handleDelete('scamreport', report._id)}
                          className="action-btn delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="page-btn"
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="page-btn"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal for editing */}
      {showModal && modalType === 'jobseeker' && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Edit Job Seeker</h3>
            <form onSubmit={(e) => { e.preventDefault(); handleUpdateJobSeeker(); }}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={editForm.name || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={editForm.email || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  value={editForm.age || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, age: parseInt(e.target.value) }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select
                  value={editForm.sex || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, sex: e.target.value }))}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="submit" className="save-btn">Save</button>
                <button type="button" onClick={() => setShowModal(false)} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">Loading...</div>
        </div>
      )}
    </div>
  );
};

export default Admin;
