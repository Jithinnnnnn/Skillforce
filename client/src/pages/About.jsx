import React, { useState, useEffect } from 'react';


import './About.css';


// SVG Icon Components
const UserIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const AdminIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
    <path d="M2 17l10 5 10-5" />
    <path d="M2 12l10 5 10-5" />
  </svg>
);

const JobIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const TrackingIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

const ThemeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const MissionIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const VisionIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

function About() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [formStatus, setFormStatus] = useState({ state: 'idle', message: '' });
  // Set to true for dark mode default

  // Set dark mode on component mount


  const teamMembers = [
    {
      imgSrc: './me.jpg',
      name: 'Jithin Jose',
      role: 'Full-Stack Developer',
      bio: 'Aspiring full-stack MERN developer and MCA student with hands-on experience in building scalable, responsiveweb applications. Proficient in React.js, Node.js, Express.js, and MongoDB with knowledge of DevOps and clouddeployment. Strong in problem-solving, collaboration, and eager to contribute to real-world projects.',
      skills: ['Frontend: - JavaScript, TypeScript, HTML, CSS - React.js, Next.js, - Tailwind CSS, Bootstrap',
        'Backend: - Node.js, Express.js, REST APIs - JWT Authentication, Bcrypt',
        'Build Tools: - Vite',
        'AI & Machine Learning: - Claude,crok',
        'Utilities: - Git, GitHub, Postman, VS Code, MS Office,cursor',
        'Soft Skills: - Problem Solving, Team Collaboration, Agile Basics']
    }
  ];

  const technologies = [
    { name: 'React.js', icon: '⚛️' },
    { name: 'Express.js', icon: '🚀' },
    { name: 'Node.js', icon: '🟢' },
    { name: 'MongoDB', icon: '🍃' },
    { name: 'Vite', icon: '⚡' }
  ];


  

  

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }
    
    return newErrors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

// ✅ FIXED handleSubmit function - Replace in About.jsx
const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Clear previous errors
  setErrors({});
  setFormStatus({ state: 'submitting', message: 'Sending feedback...' });
  
  console.log('🔍 Form data being sent:', formData);
  console.log('🔍 API URL:', 'http://localhost:5000/api/feedback');
  
  try {
    const response = await fetch('http://localhost:5000/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.message.trim()
      })
    });

    console.log('📤 Response status:', response.status);
    console.log('📤 Response ok:', response.ok);

    const data = await response.json();
    console.log('📥 Response data:', data);

    if (response.ok && data.success) {
      setFormStatus({ 
        state: 'success', 
        message: 'Thank you for your feedback! We\'ll get back to you soon.' 
      });
      
      // Reset form
      setFormData({ name: '', email: '', message: '' });
    } else {
      console.error('❌ Server returned error:', data);
      setFormStatus({ 
        state: 'error', 
        message: data.message || 'Failed to save feedback. Please try again.' 
      });
      
      if (data.errors) {
        const errorObj = {};
        data.errors.forEach(error => {
          if (typeof error === 'string') {
            errorObj.general = error;
          } else if (error.field) {
            errorObj[error.field] = error.message;
          }
        });
        setErrors(errorObj);
      }
    }
  } catch (error) {
    console.error('❌ Network error:', error);
    setFormStatus({ 
      state: 'error', 
      message: 'Network error. Please check your connection and try again.' 
    });
  }
};


  return (
    <div className="about-page">
      {/* Theme Toggle */}
    


      {/* Hero Section */}

      
      <section className="about-hero">
       
        <div className="container">


    {/* NEW: Handshake Image - Add this wrapper */}
    <div className="hero-image-wrapper">
      <img 
        src="/handshakes1.png" 
        alt="Professional Handshake" 
        className="hero-handshake-image"
      />
    </div>
          <div className="hero-content">
            
            <h1 className="hero-title">Revolutionizing Workforce Solutions</h1>
            <p className="hero-description" >

            At Skill Force, we aim to revolutionize workforce management by seamlessly connecting skilled professionals with the right opportunities.
            Our platform bridges the gap between blue-collar talent and businesses .
            </p>
            <div className="hero-actions">
              <a href="/" className="btn btn-primary" style={{ color: 'white' }}>Get Started</a>
              
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mission-section">
        <div className="container">
          <div className="mission-grid">
            <div className="mission-item">
              <div className="mission-icon">
                <MissionIcon />
              </div>
              <h3>Our Mission</h3>
              <p>To revolutionize workforce management by seamlessly connecting talent with opportunities through cutting-edge technology and human insight.</p>
            </div>
            <div className="mission-item">
              <div className="mission-icon">
                <VisionIcon />
              </div>
              <h3>Our Vision</h3>
              <p>To be the global leader in workforce solutions, creating a world where every professional finds meaningful work and businesses access top talent effortlessly.</p>
            </div>
          </div>
        </div>
      </section>

    
      
      {/* Team Section */}
      <section className="team-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Developer</h2>
           
          </div>
          
          <div className="team-grid">
            {teamMembers.map((member, index) => (
              <div key={index} className="team-card">
                <div className="team-image">
                  <img src={member.imgSrc} alt={member.name} />
                </div>
                <div className="team-info">
                  <h3 className="team-name">{member.name}</h3>
                  <p className="team-role">{member.role}</p>
                  <p className="team-bio">{member.bio}</p>
                  <div className="team-skills">
                    {member.skills.map((skill, index) => (
                      <span key={index} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="tech-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title"style={{marginTop: "10px"}}>Technology Stack</h2>
            <p className="section-description">
              Built with modern, scalable technologies for optimal performance.
            </p>
          </div>
          
          <div className="tech-grid">
            {technologies.map((tech, index) => (
              <div key={index} className="tech-card">
                <div className="tech-icon">{tech.icon}</div>
                <h4 className="tech-name">{tech.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
{/* Enhanced Attractive Contact Section */}
<section id="contact" className="contact-section">
  <div className="contact-background">
    {/* Animated Background Elements */}
    <div className="floating-shapes">
      <div className="shape shape-1"></div>
      <div className="shape shape-2"></div>
      <div className="shape shape-3"></div>
      <div className="shape shape-4"></div>
    </div>
    
    <div className="container">
      <div className="contact-wrapper">
        {/* Left Side - Contact Info */}
        <div className="contact-info">
          <div className="contact-header">
            
            <h2 className="contact-title">
             <br />
              <span className="gradient-text">Let's Start a Conversation</span>
            </h2>
            <p className="contact-description" style={{color:"#2bd865"}}>
              Ready to transform your workforce? We're here to help you build 
              the future of work with innovative solutions and expert guidance.
            </p>
          </div>

          {/* Contact Cards */}
          <div className="contact-cards">
            <div className="contact-card">
              <div className="contact-card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div className="contact-card-content">
                <h4>Email Us</h4>
                <p>contact@skillforce.com</p>
                
              </div>
            </div>

            <div className="contact-card">
              <div className="contact-card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div className="contact-card-content">
                <h4>Call Us</h4>
                <p>+1 (555) 123-4567</p>
                <span className="contact-time">Mon-Fri, 9AM-6PM</span>
              </div>
            </div>

            <div className="contact-card">
              <div className="contact-card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div className="contact-card-content">
                <h4>Visit Office</h4>
                <p>Innovation District, Tech Hub</p>
                <span className="contact-time">By appointment</span>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="social-section">
            <h4>Connect With Us</h4>
            <div className="social-links-enhanced">
              <a href="https://www.linkedin.com/in/jithin-jose-9092a91ba?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" className="social-link-enhanced linkedin">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                <span>LinkedIn</span>
              </a>
              
            
              <a href="https://github.com/Jithinnnnnn" className="social-link-enhanced github">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Side - Enhanced Form */}
        <div className="contact-form-container">
          <div className="form-glass-effect">
            <div className="form-header-enhanced">
              <div className="form-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <h3>Send us a Message</h3>
              <p style={{color:"#2bd865"}}>We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
            </div>

            <form className="contact-form-enhanced" onSubmit={handleSubmit}>
              <div className="form-group-enhanced">
                <label htmlFor="name" className="form-label-enhanced">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`form-input-enhanced ${errors.name ? 'error' : ''}`}
                  placeholder="Enter your full name"
                />
                {errors.name && <span className="error-message-enhanced">{errors.name}</span>}
              </div>

              <div className="form-group-enhanced">
                <label htmlFor="email" className="form-label-enhanced">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`form-input-enhanced ${errors.email ? 'error' : ''}`}
                  placeholder="Enter your email address"
                />
                {errors.email && <span className="error-message-enhanced">{errors.email}</span>}
              </div>

              <div className="form-group-enhanced">
                <label htmlFor="message" className="form-label-enhanced">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  className={`form-textarea-enhanced ${errors.message ? 'error' : ''}`}
                  placeholder="Tell us about your requirements, questions, or how we can help..."
                  rows="5"
                />
                {errors.message && <span className="error-message-enhanced">{errors.message}</span>}
              </div>

              <button
                type="submit"
                className={`btn-submit-enhanced ${formStatus.state === 'loading' ? 'loading' : ''}`}
                disabled={formStatus.state === 'loading'}
              >
                {formStatus.state === 'loading' ? (
                  <>
                    <div className="loading-dots">
                      <div></div>
                      <div></div>
                      <div></div>
                    </div>
                    Sending Message...
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="22" y1="2" x2="11" y2="13"/>
                      <polygon points="22,2 15,22 11,13 2,9"/>
                    </svg>
                    Send Message
                    <div className="btn-shine"></div>
                  </>
                )}
              </button>

              {formStatus.message && (
                <div className={`status-message-enhanced ${formStatus.state}`}>
                  <div className="status-icon-enhanced">
                    {formStatus.state === 'success' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20,6 9,17 4,12"/>
                      </svg>
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="15" y1="9" x2="9" y2="15"/>
                        <line x1="9" y1="9" x2="15" y2="15"/>
                      </svg>
                    )}
                  </div>
                  <div className="status-content-enhanced">
                    <h4>{formStatus.state === 'success' ? 'Success!' : 'Message Should be atleast 10 character'}</h4>
                    <p>{formStatus.message}</p>
                  </div>
                </div>
              )}
            </form>

            {/* Trust Indicators */}
            <div className="trust-indicators">
              <div className="trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span>Secure & Private</span>
              </div>
              <div className="trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12,6 12,12 16,14"/>
                </svg>
                <span>24h Response</span>
              </div>
              <div className="trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 11l3 3L22 4"/>
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                </svg>
                <span>No Spam</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

    </div>
  );
}

export default About;
