import React, { useState, useRef, useEffect } from 'react';
import stringSimilarity from 'string-similarity';
import './Chatbot.css';

// Prepare FAQ dataset using all entries from your faqResponses
const faqDataset = [
  // ========== AUTHENTICATION & REGISTRATION ==========
  {
    id: "auth_login",
    patterns: [
      "how do i sign up",
      "sign up",
      "signup",
      "register",
      "how to register",
      "how to register",
      "how do i login",
      "login",
      "how to login","how to login", "how do i login", "login", "sign in", "login process",
      "how to sign in", "login steps", "access account", "how to access my account"
    ],
    response: "To login: Click on 'Login' in the navbar → Enter your email and password → Click submit. Make sure you're logging in with the correct role (Job Seeker, Job Provider)."
  },
  {
    id: "auth_signup",
    patterns: [
      "how do i sign up", "sign up", "signup", "register", "how to register",
      "create account", "new account", "registration process", "how to create account"
    ],
    response: "To register: Click 'Sign Up' → Choose your role (Job Seeker or Job Provider) → Fill out the registration form with required details → Submit. You'll need valid email and password."
  },
  {
    id: "job_seeker_registration",
    patterns: [
      "how do i register as a job seeker",
      "job seeker registration",
      "register as job seeker",
      "job seeker signup" ,
      "how do i register as a job seeker", "job seeker registration", "register as job seeker",
      "job seeker signup", "part time job ","i am looking for a part time job ","worker registration"," i need a job" ,"employee registration", "become job seeker","how to find a job "
    ],
    response: "Job Seeker Registration: Click 'Sign Up' → Select 'Job Seeker' → Provide your Name, Email, 12-digit Aadhaar number, Age, Password, and Gender → Submit. After registration, you can browse and apply for jobs."
  },
  {
    id: "job_provider_registration",
    patterns: [
      "how do i register as a job provider",
      "job provider registration",
      "register as job provider",
      "company registration",
      "employer registration",
      "how do i add a job",
      "add job",
      "post job",
      "create job",
      "how to add job",
      "how do i register as a job provider", "job provider registration", "register as job provider",
      "company registration", "employer registration", "business registration", "become job provider"
    ],
    response: "Job Provider Registration: Click 'Sign Up' → Select 'Job Provider' → Enter your Company Name, Email, and Password → Submit. Once registered, you can post jobs and manage applicants."
  },

  {
        id: "greetings",
    patterns: [
      "hello","hi", "hey","howdy",  "greetings",  "good morning",  "good afternoon",  "good evening",  "welcome",  "hiya",  "sup",  "what's up?",  "yo",
        "how's it going?",  "long time, no see", "look who it is!",       "g'day",       "kia ora"
    ],
    response: "Hello! How can I assist you with Skill Force today?"
},
  {
    id: "help_general",
    patterns: ["help", "what can you do","guide me","how to use this"],
    response: "I can help you with login, signup, job posting, and registration queries. Just ask me!"
  },
  {
    
    id: "thanks",
    patterns: [
      "thank you",
      "thanks","thank you so much",  "many thanks",  "thanks a lot",   "thanks a million",   "i appreciate it",
      "i truly appreciate you",   "i'm grateful",   "i'm so grateful",   "i can't thank you enough",   "much obliged",   "i owe you one",
      "you’re a lifesaver", "you’re the best",   "a heartfelt thanks"
    ],
    response: "You're welcome! Feel free to ask if you need more help."  
},

{
  id: "goodbye",
  patterns: ["bye", "goodbye","bey","ok bey","ok by","ty","Ty","tysm","bi"],
  response: "Goodbye! Have a great day using Skill Force!"
},
  {
    id: "aadhaar_validation",
    patterns: [
      "aadhaar number", "what is aadhaar", "aadhaar validation", "aadhaar required",
      "why aadhaar", "aadhaar verification", "12 digit number", "identity verification"
    ],
    response: "Aadhaar is a 12-digit unique identification number required for job seeker registration to ensure identity authenticity and prevent fraud. Enter your Aadhaar number without spaces during registration."
  },

  // ========== JOB SEEKER FEATURES ==========
  {
    id: "browse_jobs",
    patterns: [
      "how to find jobs", "browse jobs", "search jobs", "view jobs", "available jobs",
      "job listings", "see jobs", "find work", "job opportunities"
    ],
    response: "To browse jobs: Login as Job Seeker → You'll see all available jobs with details like job title, work role, location, dates, times, salary, languages required, and descriptions. You can apply directly from the job listings."
  },
  {
    id: "apply_job",
    patterns: [
      "how to apply", "apply for job", "job application", "apply to job", "submit application",
      "how do i apply for a job", "application process", "how to apply for jobs"
    ],
    response: "To apply for a job: Login as Job Seeker → Browse available jobs → Click 'Apply' on your desired job. The system will check for schedule conflicts automatically. You can track your application status in real-time (pending, accepted, or rejected)."
  },
  {
    id: "schedule_conflict",
    patterns: [
      "schedule conflict", "double booking", "multiple jobs", "same date jobs",
      "conflict detection", "can i apply for multiple jobs", "overlapping jobs"
    ],
    response: "Skill Force has intelligent schedule conflict detection that prevents you from applying to multiple jobs on the same date. This ensures you don't get double-booked and helps maintain reliability with employers."
  },
  {
    id: "track_application",
    patterns: [
      "track application", "application status", "check application", "my applications",
      "view applications", "application tracking", "application history", "applied jobs"
    ],
    response: "To track applications: Login → View 'Applied Jobs' section. You'll see all your applications with real-time status updates: Pending (under review), Accepted (you got the job), or Rejected. Full job details are also displayed for each application."
  },
  {
    id: "scam_report",
    patterns: [
      "report scam", "fraudulent job", "fake job", "suspicious job", "scam reporting",
      "report fraud", "how to report scam", "job fraud", "report suspicious job"
    ],
    response: "To report a scam: Browse jobs → Find the suspicious job → Click 'Report Scam' → Provide a detailed reason (minimum 10 characters) → Submit. Admin will review your report and take appropriate action. Your reports are tracked to prevent duplicates."
  },

  // ========== JOB PROVIDER FEATURES ==========
  {
    id: "post_job",
    patterns: [
      "how to post job", "post a job", "add job", "create job", "job posting",
      "how do i add a job", "publish job", "how to create job posting"
    ],
    response: "To post a job: Login as Job Provider → Go to 'Add Job' section → Fill in Job Title, Work Role, Start/End Dates, Start/End Times, Location, Salary Details (type and amount), Number of Employees needed, Required Languages, Job Description, and Contact Info → Submit. Your job will be visible to all job seekers immediately."
  },
  {
    id: "salary_types",
    patterns: [
      "salary types", "payment types", "salary options", "wage types", "compensation types",
      "daily salary", "monthly salary", "hourly pay", "fixed payment"
    ],
    response: "Skill Force supports multiple salary types: Daily, Weekly, Monthly, Hourly, and Fixed. Choose the appropriate type when posting a job and specify the amount. This helps job seekers understand the payment structure clearly."
  },
  {
    id: "view_applicants",
    patterns: [
      "view applicants", "see applicants", "check applicants", "manage applicants",
      "applicant management", "who applied", "application management", "applicant list"
    ],
    response: "To view applicants: Login as Job Provider → View 'Posted Jobs' → Click on any job to see the applicant list. You'll see detailed profiles including name, email, age, gender, and application dates. You can update application status for each applicant."
  },
  {
    id: "update_status",
    patterns: [
      "update application status", "accept applicant", "reject applicant", "change status",
      "application approval", "hire candidate", "decline application"
    ],
    response: "To update application status: View your job's applicants → Click on status dropdown for any applicant → Select 'Accepted' (to hire), 'Rejected' (to decline), or keep as 'Pending'. Changes are updated in real-time and applicants can see the status immediately."
  },
  {
    id: "posted_jobs",
    patterns: [
      "my posted jobs", "view posted jobs", "my jobs", "jobs i posted", "posted job list",
      "manage my jobs", "see my postings"
    ],
    response: "To view your posted jobs: Login as Job Provider → Dashboard shows all your posted jobs with complete details including job title, dates, location, salary, requirements, and applicant counts. You can manage applicants from here."
  },

  // ========== ADMIN FEATURES ==========
  {
    id: "admin_dashboard",
    patterns: [
      "admin dashboard", "admin panel", "admin features", "admin access",
      "what can admin do", "admin functionality", "admin capabilities"
    ],
    response: "Admin Dashboard provides comprehensive platform management: Real-time statistics, User management (job seekers & providers), Job listings management, Feedback review, Scam report handling, and full CRUD operations. Includes search, filtering, pagination, and dark/light themes."
  },
  {
    id: "admin_stats",
    patterns: [
      "platform statistics", "admin statistics", "user count", "job count",
      "platform analytics", "dashboard stats", "system statistics"
    ],
    response: "Admin Dashboard displays comprehensive real-time statistics: Total job seekers, Total job providers, Total jobs posted, Total applications, Pending applications, Feedback count, and Scam reports. This provides complete platform overview at a glance."
  },
  {
    id: "user_management",
    patterns: [
      "user management", "manage users", "edit users", "delete users",
      "user administration", "manage job seekers", "manage job providers"
    ],
    response: "Admin User Management: View all job seekers and job providers with search and pagination → See detailed profiles (name, email, age, gender, registration date) → Edit user information → Delete users with confirmation. Separate tabs for job seekers and providers."
  },
  {
    id: "scam_report_admin",
    patterns: [
      "admin scam reports", "review scam reports", "manage scam reports", "handle fraud reports",
      "scam report status", "investigate scam", "resolve scam report"
    ],
    response: "Admin Scam Report Management: View all scam reports with reporter and job details → Filter by status (Pending, Investigating, Resolved, Dismissed) → Update report status to track investigation progress → Take action on reported jobs. Helps maintain platform integrity."
  },

  // ========== PLATFORM FEATURES ==========
  {
    id: "what_is_skillforce",
    patterns: [
      "what is skill force", "about skill force", "what is this platform", "tell me about skillforce",
      "platform overview", "what does skillforce do", "skillforce features"
    ],
    response: "Skill Force is a Smart Workforce Management System that connects skilled and semi-skilled workers with businesses across construction, hospitality, logistics, healthcare, and more. It automates hiring by enabling job seekers to find and apply for jobs while employers can post requirements and find suitable candidates instantly through automated matching."
  },
  {
    id: "industries",
    patterns: [
      "which industries", "sectors supported", "industry types", "job sectors",
      "what industries", "types of jobs", "job categories"
    ],
    response: "Skill Force supports multiple industries: Construction, Hospitality, Logistics, Healthcare, Manual Labour, Film and Television, Food Services, and more. The platform is designed for both skilled and semi-skilled workforce across all sectors."
  },
  {
    id: "technologies",
    patterns: [
      "what technologies", "tech stack", "built with", "technology used",
      "mern stack", "what is mern", "platform technology"
    ],
    response: "Skill Force is built with MERN Stack: MongoDB (database), Express.js (backend framework), React.js with Vite (frontend), and Node.js (runtime). Also uses JWT authentication, Bcrypt security, Tailwind CSS, Bootstrap, and MongoDB Atlas for cloud hosting."
  },
  {
    id: "security",
    patterns: [
      "is it secure", "security features", "data security", "safe platform",
      "privacy", "how secure", "data protection", "authentication security"
    ],
    response: "Skill Force uses enterprise-grade security: JWT token-based authentication, Bcrypt password encryption, role-based access control, Aadhaar verification for job seekers, secure session management, and scam reporting system for fraud prevention."
  },
  {
    id: "mobile_access",
    patterns: [
      "mobile app", "mobile access", "phone access", "responsive design",
      "use on mobile", "mobile friendly", "access from phone"
    ],
    response: "Skill Force features a fully responsive design that works seamlessly on mobile phones, tablets, and desktops. You can access all features through your mobile browser without needing a separate app."
  },
  {
    id: "benefits_seeker",
    patterns: [
      "job seeker benefits", "why use as job seeker", "benefits for workers",
      "advantages for job seekers", "why register as job seeker"
    ],
    response: "Job Seeker Benefits: Easy job discovery and application, Schedule conflict prevention, Real-time application tracking, Scam reporting for safety, Aadhaar-based identity verification, Wide range of industries and job types, Direct communication with employers."
  },
  {
    id: "benefits_provider",
    patterns: [
      "job provider benefits", "employer benefits", "why post jobs here",
      "benefits for companies", "why use as employer"
    ],
    response: "Job Provider Benefits: Streamlined job posting process, Efficient applicant management, Real-time status updates, Reduced time-to-hire, Better candidate screening, Centralized platform for all hiring needs, Direct access to verified workers."
  },
  {
    id: "payment",
    patterns: [
      "payment", "how to pay", "payment methods", "payment process",
      "charges", "fees", "cost", "pricing"
    ],
    response: "Currently, Skill Force provides core platform features for connecting job seekers and employers. For specific payment details, salary arrangements, or platform fees, please contact support or check the latest updates in your dashboard."
  },

  // ========== CHATBOT & HELP ==========
  {
    id: "chatbot_features",
    patterns: [
      "what can chatbot do", "chatbot features", "chatbot help", "what can you help with",
      "chatbot capabilities", "what questions can i ask"
    ],
    response: "I can help you with: Registration and login processes, Job posting instructions, Job seeker guidance, Application procedures, Platform features, Admin functionalities, Technical information, and General navigation. Just ask me anything about Skill Force!"
  },
  {
    id: "help_general",
    patterns: [
      "help", "need help", "guide me", "how to use this", "getting started",
      "help me", "i need assistance", "show me how"
    ],
    response: "I'm here to help! You can ask me about: How to register (job seeker or provider), How to login, How to post jobs, How to apply for jobs, Platform features, Admin functions, Technical details, or any other questions about Skill Force."
  },
  {
    id: "feedback",
    patterns: [
      "give feedback", "submit feedback", "feedback form", "how to give feedback","is there any customer service or feedback ",
      "contact", "reach out", "submit suggestion"
    ],
    response: "To submit feedback: Go to the 'About' or 'Contact' page → Fill in the feedback form with your Name, Email, and Message (minimum characters required) → Submit. Your feedback helps us improve Skill Force!"
  },
  {
    id: "logout",
    patterns: [
      "how to logout", "logout", "sign out", "log out", "exit account",
      "how to sign out", "close account session"
    ],
    response: "To logout: Click on the 'Logout' button in your dashboard or navigation menu. This will end your session securely and you'll need to login again to access your account."
  },
  {
    id: "forgot_password",
    patterns: [
      "forgot password", "reset password", "password recovery", "can't login",
      "lost password", "change password", "password reset"
    ],
    response: "Currently, if you've forgotten your password, please contact the admin or support team for assistance. Future updates may include a self-service password reset feature."
  },
  {
    id: "profile_update",
    patterns: [
      "update profile", "edit profile", "change details", "modify profile",
      "update information", "change profile", "edit details"
    ],
    response: "Profile management features vary by role. Job Seekers can manage personal details, Job Providers can update company information, and Admins have full editing capabilities. Login to your dashboard to access profile settings."
  },

  // ========== GREETINGS & SOCIAL ==========
  {
    id: "greetings",
    patterns: [
      "hello", "hlo","hi", "hey", "howdy", "greetings", "good morning", "good afternoon",
      "good evening", "welcome", "hiya", "sup", "what's up", "yo", "how's it going",
      "g'day", "namaste", "bonjour"
    ],
    response: "Hello! 👋 Welcome to Skill Force - Smart Workforce Management System! I'm your AI assistant. How can I help you today?"
  },
  {
    id: "thanks",
    patterns: [
      "thank you", "thanks", "thank you so much", "many thanks", "thanks a lot",
      "thanks a million", "i appreciate it", "i'm grateful", "much obliged",
      "you're a lifesaver", "tysm", "thx","tq"
    ],
    response: "You're very welcome! 😊 Feel free to ask if you need any more help with Skill Force. I'm always here to assist!"
  },
  {
    id: "goodbye",
    patterns: [
      "bye", "goodbye", "see you", "later", "take care", "farewell",
      "bey", "ok bye", "ok by", "bi", "catch you later", "peace out"
    ],
    response: "Goodbye! 👋 Have a great day using Skill Force! Feel free to come back anytime you need help."
  },
  {
    id: "how_are_you",
    patterns: [
      "how are you", "how are you doing", "how's it going", "what's up",
      "how do you feel", "are you okay", "how are things"
    ],
    response: "I'm functioning perfectly and ready to help! 🤖 How can I assist you with Skill Force today?"
  },
  {
    id: "who_are_you",
    patterns: [
      "who are you", "what are you", "your name", "introduce yourself",
      "tell me about yourself", "who made you", "what's your name"
    ],
    response: "I'm the Skill Force AI Assistant, powered by an intelligent FAQ system with fuzzy matching algorithms. I was created to help users navigate the Skill Force platform efficiently. I can answer questions about registration, job posting, applications, and more!"
  }
  
];

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your Skill Force Assistant 🤖 How can I help you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Pre-process FAQ dataset for faster lookups
  const { allPatterns, patternToResponse } = React.useMemo(() => {
    const patterns = [];
    const responseMap = {};
    faqDataset.forEach(item => {
      item.patterns.forEach(pattern => {
        patterns.push(pattern);
        responseMap[pattern] = item.response;
      });
    });
    return { allPatterns: patterns, patternToResponse: responseMap };
  }, []);

  // FAQ fuzzy matching logic
  const getBotResponse = (userMessage) => {
    const normalizedMessage = userMessage.toLowerCase().trim();

    // Exact match
    if (patternToResponse[normalizedMessage]) {
      return patternToResponse[normalizedMessage];
    }

    // Fuzzy match: 0.7 threshold
    const bestMatch = stringSimilarity.findBestMatch(normalizedMessage, allPatterns);
    if (bestMatch.bestMatch.rating >= 0.7) {
      return patternToResponse[bestMatch.bestMatch.target];
    }

    // Partial match (includes)
    for (const pattern of allPatterns) {
      if (normalizedMessage.includes(pattern) || pattern.includes(normalizedMessage)) {
        return patternToResponse[pattern];
      }
    }

    // Fallback
    return "Sorry, I don't understand. Please ask about login, signup, job posting, or registration.";
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const asked = inputValue;
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        text: getBotResponse(asked),
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1200);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleChatbot = () => {
    setIsOpen(!isOpen);
  };

  const closeChatbot = () => {
    setIsOpen(false);
    setMessages([
      {
        id: 1,
        text: "Hello! I'm your Skill Force Assistant 🤖 How can I help you today?",
        sender: 'bot',
        timestamp: new Date()
      }
    ]);
  };

  return (
    <>
      {/* Chat Bubble */}
      <div 
        className={`chatbot-bubble ${isOpen ? 'hidden' : ''}`}
        onClick={toggleChatbot}
      >
        <span className="chatbot-bubble-icon">💬</span>
      </div>

      {/* Chat Window */}
      <div className={`chatbot-window ${isOpen ? 'open' : ''}`}>
        <div className="chatbot-header">
          <div className="chatbot-header-content">
            <h3 className="chatbot-title">Skill Force Assistant 🤖</h3>
            <span className="chatbot-status">Online</span>
          </div>
          <button 
            className="chatbot-close-btn"
            onClick={closeChatbot}
          >
            ✕
          </button>
        </div>

        <div className="chatbot-messages">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`chatbot-message ${message.sender}`}
            >
              <div className="chatbot-message-content">
                {message.text}
              </div>
              <div className="chatbot-message-time">
                {message.timestamp.toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="chatbot-message bot">
              <div className="chatbot-message-content typing">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chatbot-input-container">
          <input
            ref={inputRef}
            type="text"
            className="chatbot-input"
            placeholder="Type your message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button 
            className="chatbot-send-btn"
            onClick={handleSendMessage}
            disabled={!inputValue.trim()}
          >
            Send
          </button>
        </div>
      </div>
      {isOpen && <div className="chatbot-backdrop" onClick={closeChatbot}></div>}
    </>
  );
};

export default Chatbot;
