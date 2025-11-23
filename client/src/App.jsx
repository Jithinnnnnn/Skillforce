// src/App.jsx

import React from 'react';
// 1. Removed BrowserRouter as it's already in main.jsx
import { Routes, Route } from 'react-router-dom'; 
import { ThemeProvider } from './context/ThemeContext.jsx'; 
import Navbar from './components/Navbar';
import Home from './pages/Home';
import About from './pages/About';
import Admin from './pages/Admin.jsx';
import Jobprovider from './pages/Jobprovider.jsx';
import Jobseeker from './pages/Jobseeker.jsx';
import './index.css';

function App() {
  return (
    // 2. The ThemeProvider wraps all the components that need the theme.
    <ThemeProvider>
      {/* 3. The Router is no longer here. */}
      <Navbar />
      <main style={{ paddingTop: '80px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/admin"element={<Admin />} />
          <Route path="/jobprovider" element={<Jobprovider />} />
           <Route path="/jobseeker" element={<Jobseeker />} />   
        </Routes>
      </main>
    </ThemeProvider>
  );
}

export default App;
