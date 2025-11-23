import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

// Professional SVG Icon Components
const BriefcaseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
    <line x1="8" y1="21" x2="16" y2="21"/>
    <line x1="12" y1="17" x2="12" y2="21"/>
  </svg>
);

const UsersIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const BoltIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/>
  </svg>
);

const RocketIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
    <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>
  </svg>
);

const StarIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2"/>
  </svg>
);

const ShieldIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
);

const TrendingUpIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/>
    <polyline points="17,6 23,6 23,12"/>
  </svg>
);

const OfficeWorkerIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const BuildingIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
    <line x1="8" y1="6" x2="8" y2="6.01" />
    <line x1="8" y1="10" x2="8" y2="10.01" />
    <line x1="8" y1="14" x2="8" y2="14.01" />
    <line x1="8" y1="18" x2="8" y2="18.01" />
    <line x1="16" y1="6" x2="16" y2="6.01" />
    <line x1="16" y1="10" x2="16" y2="10.01" />
    <line x1="16" y1="14" x2="16" y2="14.01" />
    <line x1="16" y1="18" x2="16" y2="18.01" />
  </svg>
);

const ClockIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12,6 12,12 16,14"/>
  </svg>
);



const ThumbsUpIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
  </svg>
);

// Enhanced stats data
const stats = [
  
];

const StatItem = ({ number, label, icon, delay = 0 }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const statRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setIsVisible(true);
          }, delay);
        }
      },
      { threshold: 0.5 }
    );

    if (statRef.current) {
      observer.observe(statRef.current);
    }

    return () => observer.disconnect();
  }, [delay]);

  useEffect(() => {
    if (!isVisible) return;

    const cleaned = number.replace(/[^0-9]/g, '');
    const end = parseInt(cleaned);
    let suffix = '';
    if (number.endsWith('+')) suffix = '+';
    else if (number.endsWith('%')) suffix = '%';
    else if (number.endsWith('hrs')) suffix = 'hrs';

    let current = 0;
    const duration = 2000;
    const increment = end / (duration / 16);

    const animate = () => {
      current += increment;
      if (current >= end) {
        setCount(end);
      } else {
        setCount(Math.floor(current));
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [number, isVisible]);

  const suffix = number.replace(/[0-9,]/g, '');
  const displayNumber = suffix === 'hrs' ? count : count.toLocaleString();
  const display = displayNumber + suffix;

  return (
    <div 
      ref={statRef}
      className={`stat-item ${isVisible ? 'visible' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <div className="stat-number">{display}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
};

// Intersection Observer Hook for animations
const useIntersectionObserver = (options = {}) => {
  const [ref, setRef] = useState(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    if (!ref) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, { threshold: 0.1, ...options });

    observer.observe(ref);
    return () => observer.disconnect();
  }, [ref, options]);

  return [setRef, isIntersecting];
};

const Home = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [modalAnimation, setModalAnimation] = useState('');

  // Intersection observers for sections
  const [industriesRef, industriesVisible] = useIntersectionObserver();
  const [featuresRef, featuresVisible] = useIntersectionObserver();
  const [ctaRef, ctaVisible] = useIntersectionObserver();

  useEffect(() => {
    setIsVisible(true);
    if (isModalOpen) {
      document.body.classList.add('modal-open');
      setModalAnimation('modal-enter');
    } else {
      document.body.classList.remove('modal-open');
      setModalAnimation('modal-exit');
    }
    return () => document.body.classList.remove('modal-open');
  }, [isModalOpen]);

  const handleModalOpen = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = (e) => {
    if (e.target === e.currentTarget) {
      setModalAnimation('modal-exit');
      setTimeout(() => setIsModalOpen(false), 300);
    }
  };

  const handleUserTypeSelect = (type) => {
    setModalAnimation('modal-exit');
    setTimeout(() => {
      setIsModalOpen(false);
      if (type === 'jobseeker') {
        navigate('/jobseeker');
      } else if (type === 'jobprovider') {
        navigate('/jobprovider');
      }
    }, 300);
  };

  const industries = [
    {
      name: "Manual Labor", 
      description: "The construction sector remains a primary source of daily wage work. Opportunities typically involve manual labor such as digging, lifting, mixing concrete, and assisting skilled tradespeople.",
      icon: <BriefcaseIcon />,
      
    },
    {
      name: " Film and Television Production",
      description: "he entertainment industry relies heavily on daily wage workers for various on-set and off-set tasks. These roles can include spot boys, light assistants, set construction helpers, and junior artists ",
      icon: <ShieldIcon />,
    
    },
    {
      name: "Food Services",
      description: "Restaurants, hotels, and catering companies often hire temporary staff for specific events or during peak business hours. This can include kitchen help, serving staff, and cleaning crews. ",
      icon: <TrendingUpIcon />,
    
    }
  ];

  const features = [
    {
      title: "Verified Professionals",
      description: "Every candidate undergoes comprehensive background checks, skill assessments, and certification verification for guaranteed quality.",
      icon: <ShieldIcon />,
      color: "blue"
    },
    {
      title: "Rapid Deployment",
      description: "Industry-leading 24-48 hour placement guarantee for urgent staffing requirements with our pre-screened talent pool.", 
      icon: <BoltIcon />,
      color: "yellow"
    },
    {
      title: "Customer Support",
      description: "Dedicated account managers and round-the-clock technical support ensuring seamless operations and clear communication.",
      icon: <StarIcon />,
      color: "green"
    },
    {
      title: "Flexible Workforce Solutions",
      description: "Comprehensive staffing options including temporary, permanent, contract-to-hire, and project-based assignments.",
      icon: <RocketIcon />,
      color: "purple"
    }
  ];

  return (
    <div className={`home ${isVisible ? 'loaded' : ''}`}>
      {/* Geometric Background */}
      <div className="geometric-background">
        <div className="geometric-shape shape-circle"></div>
        <div className="geometric-shape shape-triangle"></div>
        <div className="geometric-shape shape-square"></div>
        <div className="geometric-shape shape-hexagon"></div>
      </div>

      {/* Hero Section */}
      <section className="hero" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
        <div className="hero-background" >
       
          <div className="particle-field">
            {Array.from({ length: 20 }, (_, i) => (
              <div key={i} className={`particle particle-${i + 1}`}></div>
            ))}
          </div>
          <div className="floating-shapes">
            <div className="shape shape-1"><BriefcaseIcon /></div>
            <div className="shape shape-2"><UsersIcon /></div>
            <div className="shape shape-3"><BoltIcon /></div>
            <div className="shape shape-4"><RocketIcon /></div>
            <div className="shape shape-5"><StarIcon /></div>
            <div className="shape shape-6"><ShieldIcon /></div>
          </div>
        </div>
        
        <div className="container"style={{ maxWidth: '100%', margin: 0, padding: 0, display: 'flex', justifyContent: 'flex-start' }} >


          <div className="hero-content" style={{ 
      textAlign: 'left', 
      margin: 0, 
      marginLeft: '0',
      paddingLeft: '6rem',
      paddingRight: '2rem',
      maxWidth: '900px'
    }}>
            <div className="hero-badge">
              <div className="badge-icon">
             
              </div>
        
            </div>
            
            <h1 className="cta-title" style={{marginTop: '-160px'}}>
            <span className="cta-title"  style={{ display: 'inline-block', marginBottom: '-10px' }}>
             
             </span>

              <span className="enhancedText" >Transform Your Workforce with Skill Force</span>
            </h1>
            <p className="cta-description" style={{ 
        fontWeight: 'bold', 
        textAlign: 'left',
        marginLeft: 0,
        marginRight: 'auto'
      }} >
            
            Skill Force simplifies hiring by connecting businesses <br/>
            with trusted , skilled professionals in key industries<br/>
            like Manual Labour , Filim and Telivison , and Food Services. <br/>
            Our smart platform ensures fast, reliable, and efficient staffing </p>
            <div className="hero-actions" style={{ 
        display: 'flex', 
        justifyContent: 'flex-start',
        gap: '1rem'
      }}>
              <button 
                className="btn btn-primary btn-hero ripple-effect"
                onClick={handleModalOpen}
              >
                <span>Get Started</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="7" y1="17" x2="17" y2="7"/>
                  <polyline points="7,7 17,7 17,17"/>
                </svg>
              </button>
              <a href="/About" className="btn btn-primary btn-large ripple-effect">
                <span style={{ color: 'white' }}>Learn More</span>
              </a>
            </div>
            
            {/* Stats Bar */}
            <div className="stats-bar">
              {stats.map((stat, index) => (
                <StatItem 
                  key={index} 
                  number={stat.number} 
                  label={stat.label} 
                  icon={stat.icon}
                  delay={index * 200}
                />
              ))}
            </div>
          </div>
        </div>


        <div className="hero-image-container">
        <img src="/skillforce2.png" alt="We Believe In Skill Force" className="hero-side-image" />

</div>
      </section>

      {/* Industries Section */}
      <section 
        id="industries" 
        className={`industries-section ${industriesVisible ? 'visible' : ''}`}
        ref={industriesRef}
      >
        <div className="container">
          <div className="section-header">
            <div className="section-badge">Our Expertise</div>
            <h2 className="section-title"></h2>
            
          </div>
          
          <div className="industries-grid">
            {industries.map((industry, index) => (
              <div 
                key={index} 
                className="industry-card"
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <div className="card-header">
                  <div className="industry-icon">{industry.icon}</div>
                
                </div>
                <h3 className="industry-name">{industry.name}</h3>
                <p className="industry-description">{industry.description}</p>
                <div className="card-footer">
                  <button className="explore-btn">
                    
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"/>
                      <polyline points="7,7 17,7 17,17"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section 
        id="features"
        className="features-section visible"
        ref={featuresRef}
      >
        <div className="container">
          <div className="section-header">
            
            <h2 className="section-title">Exceptional Staffing Excellence</h2>
         
          </div>
          
          <div className="features-grid">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className={`feature-card feature-${feature.color}`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <div className="feature-accent"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`cta-section ${ctaVisible ? 'visible' : ''}`} ref={ctaRef}>
        <div className="cta-background">
          <div className="cta-particles">
            {Array.from({ length: 15 }, (_, i) => (
              <div key={i} className={`cta-particle cta-particle-${i + 1}`}></div>
            ))}
          </div>
        </div>
        <div className="container">
          <div className="cta-content">
            
            <h2 className="enhancedText">Build Your Dream Team Today</h2>
            <p className="cta-description">
              Join industry leaders who trust SkillForce for their critical staffing needs. 
              Experience the difference professional recruitment makes.
            </p>
            <div className="cta-actions">
             
              <div className="cta-note">
            
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Modal */}
      {isModalOpen && (
        <div className={`modal-overlay ${modalAnimation}`} onClick={handleModalClose}>
          <div className="modal-container">
            <div className="modal-backdrop"></div>
            <div className="modal-content">
              {/* Modal Header */}
              <div className="modal-header">
                <div className="modal-brand">
                  <div className="brand-icon">
                    <ShieldIcon />
                  </div>
                  <div className="brand-text">
                  
                    <p>SkillForce</p>
                  </div>
                </div>
                <button 
                  className="modal-close"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close modal"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              {/* User Type Selection */}
              <div className="modal-body">
                

                <div className="user-type-grid">
                  <div 
                    className="user-type-card jobseeker-card"
                    onClick={() => handleUserTypeSelect('jobseeker')}
                    tabIndex="0"
                    role="button"
                    onKeyPress={(e) => e.key === 'Enter' && handleUserTypeSelect('jobseeker')}
                  >
                    <div className="card-glow"></div>
                    <div className="card-icon">
                      <OfficeWorkerIcon />
                    </div>
                    <div className="card-content">
                      <h3>Job Seeker</h3>
                      
                      <div className="card-features">
                        <span>• Personalized job matching</span>

                      </div>
                    </div>
                    <div className="card-arrow">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="7" y1="17" x2="17" y2="7"/>
                        <polyline points="7,7 17,7 17,17"/>
                      </svg>
                    </div>
                  </div>

                  <div className="divider-container">
                    <div className="divider-line"></div>
                    <span className="divider-text">OR</span>
                    <div className="divider-line"></div>
                  </div>

                  <div 
                    className="user-type-card jobprovider-card"
                    onClick={() => handleUserTypeSelect('jobprovider')}
                    tabIndex="0"
                    role="button"
                    onKeyPress={(e) => e.key === 'Enter' && handleUserTypeSelect('jobprovider')}
                  >
                    <div className="card-glow"></div>
                    <div className="card-icon">
                      <BuildingIcon />
                    </div>
                    <div className="card-content">
                      <h3>job provider</h3>  
                      <div className="card-features">
                        <span>• Pre-screened candidates</span>
                        
                       
                      </div>
                    </div>
                    <div className="card-arrow">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="7" y1="17" x2="17" y2="7"/>
                        <polyline points="7,7 17,7 17,17"/>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="modal-footer">
                <div className="trust-badges">
                  <div className="trust-badge">
                    <ShieldIcon />
                    <span>Secure & Verified</span>
                  </div>
                  <div className="trust-badge">
                    <StarIcon />
                    
                  </div>
                  <div className="trust-badge">
                    <BoltIcon />
                    <span>Instant Access</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;