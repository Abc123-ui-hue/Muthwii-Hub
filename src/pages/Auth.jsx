import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../components/common/NotificationProvider';
import { LogIn, UserPlus, Mail, Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, Home } from 'lucide-react';
import './Auth.css';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80', // High-end tech architecture
  'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80', // Professional meeting/collaboration
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80', // Technology/Design
  'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80'  // Global Business
];

const Auth = () => {
  const [currentScreen, setCurrentScreen] = useState('login'); // 'login' | 'register' | 'otp'
  const [bgIndex, setBgIndex] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form States
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const [countdown, setCountdown] = useState(0);
  
  const { login, register, verifyOtp, resendOtp } = useAuth(); // Assume we will add these to context
  const { showNotification } = useNotifications();
  const navigate = useNavigate();

  // Background rotater
  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);

    // Auto focus next
    if (value !== '' && index < 5) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      otpRefs.current[index - 1].focus();
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (currentScreen === 'login') {
        const res = await login(formData.email, formData.password);
        if (res.requiresOtp) {
          showNotification("Check your email for the verification code.", "info");
          setCurrentScreen('otp');
          setCountdown(60);
        } else if (res.success) {
          navigate('/');
        } else {
          showNotification(res.message, "error");
        }
      } else {
        const res = await register(formData.name, formData.email, formData.password);
        if (res.requiresOtp) {
          showNotification("Check your email for the verification code.", "info");
          setCurrentScreen('otp');
          setCountdown(60);
        } else if (res.success) {
          navigate('/');
        } else {
          showNotification(res.message, "error");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otpCode.join('');
    if (code.length < 6) return showNotification("Enter standard 6-digit code", "error");

    setIsLoading(true);
    try {
      const res = await verifyOtp(formData.email, code);
      if (res.success) {
        showNotification("Authentication successful!", "success");
        navigate('/');
      } else {
        showNotification(res.message, "error");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Absolute Back Button */}
      <button 
        onClick={() => navigate('/')} 
        style={{ position: 'absolute', top: '2rem', right: '2rem', zIndex: 10000, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.5rem 1rem', borderRadius: '12px', display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}
      >
        <Home size={16} /> Skip to Site
      </button>

      {/* LEFT SECTION - Hero Splash */}
      <section className="auth-hero-section">
        <div className="auth-hero-bg">
          {HERO_IMAGES.map((src, i) => (
            <img 
              key={i} 
              src={src} 
              alt="Muthwii Hub Lifestyle" 
              className={`hero-image ${i === bgIndex ? 'active' : ''}`} 
            />
          ))}
        </div>
        
        <div className="auth-hero-content">
          <div className="auth-hero-logo">
            <ShieldCheck size={32} /> Muthwii Hub
          </div>
          <h1>Innovating the<br/>African Frontier.</h1>
          <p>
            Connect, discover, and build with the sharpest minds across the continent. 
            Join the premier enterprise hub for creators, businesses, and global talent.
          </p>
          
          <div className="hero-features" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '2rem' }}>
            <div className="feature-item">
              <div style={{ color: 'var(--accent-blue)', marginBottom: '0.5rem', fontWeight: 'bold' }}>01</div>
              <p style={{ fontSize: '0.9rem', color: 'white', fontWeight: 'bold', margin: 0 }}>Secure Marketplace</p>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', margin: 0 }}>Verified transactions only.</p>
            </div>
            <div className="feature-item">
              <div style={{ color: 'var(--accent-blue)', marginBottom: '0.5rem', fontWeight: 'bold' }}>02</div>
              <p style={{ fontSize: '0.9rem', color: 'white', fontWeight: 'bold', margin: 0 }}>Real-time Hub</p>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', margin: 0 }}>Instant news and trends.</p>
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT SECTION - Auth Form */}
      <section className="auth-form-section">
        <div className="auth-panel">
          
          {/* LOGIN SCREEN */}
          {currentScreen === 'login' && (
            <div className="form-screen">
              <div className="auth-header">
                <h2>Sign In</h2>
                <p>Enter your details to access your dashboard.</p>
              </div>

              <form onSubmit={handleAuthSubmit}>
                <div className="input-group">
                  <Mail className="input-icon" size={20} />
                  <input type="email" name="email" placeholder="Email Address" required value={formData.email} onChange={handleInputChange} />
                </div>
                
                <div className="input-group">
                  <Lock className="input-icon" size={20} />
                  <input type={showPassword ? "text" : "password"} name="password" placeholder="Password" required value={formData.password} onChange={handleInputChange} />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="auth-options">
                  <label><input type="checkbox" /> Remember me</label>
                  <button type="button">Forgot Config?</button>
                </div>

                <button type="submit" className={`auth-submit ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                  {isLoading ? 'Authenticating...' : <>Login Securely <ArrowRight size={18} /></>}
                </button>
              </form>

              <div className="auth-footer">
                <button type="button" onClick={() => setCurrentScreen('register')}>
                  New to Muthwii? <span>Create Account</span>
                </button>
              </div>
            </div>
          )}

          {/* REGISTER SCREEN */}
          {currentScreen === 'register' && (
            <div className="form-screen">
              <div className="auth-header">
                <h2>Join Muthwii</h2>
                <p>Register safely to start building your network.</p>
              </div>

              <form onSubmit={handleAuthSubmit}>
                <div className="input-group">
                  <User className="input-icon" size={20} />
                  <input type="text" name="name" placeholder="Full Name" required value={formData.name} onChange={handleInputChange} />
                </div>

                <div className="input-group">
                  <Mail className="input-icon" size={20} />
                  <input type="email" name="email" placeholder="Email Address" required value={formData.email} onChange={handleInputChange} />
                </div>
                
                <div className="input-group" style={{ marginBottom: '2rem' }}>
                  <Lock className="input-icon" size={20} />
                  <input type={showPassword ? "text" : "password"} name="password" placeholder="Create Password" required minLength="8" value={formData.password} onChange={handleInputChange} />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <button type="submit" className={`auth-submit ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                  {isLoading ? 'Creating Gateway...' : <>Register Account <UserPlus size={18} /></>}
                </button>
              </form>

              <div className="auth-footer">
                <button type="button" onClick={() => setCurrentScreen('login')}>
                  Already have an account? <span>Sign In</span>
                </button>
              </div>
            </div>
          )}

          {/* OTP VERIFICATION SCREEN */}
          {currentScreen === 'otp' && (
            <div className="form-screen">
              <div className="auth-header">
                <h2>Security Check</h2>
                <p>We've sent a 6-digit verification code to <strong>{formData.email}</strong>. Please enter it below.</p>
              </div>

              <form onSubmit={handleVerifyOtp}>
                <div className="otp-container">
                  {otpCode.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => otpRefs.current[i] = el}
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      className="otp-box"
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    />
                  ))}
                </div>

                <div className="resend-timer">
                  {countdown > 0 
                    ? `Resend code available in ${countdown}s` 
                    : <button type="button" className="resend-btn" onClick={() => { setCountdown(60); showNotification("New code generated", "info"); }}>Resend Verification Code</button>
                  }
                </div>

                <button type="submit" className={`auth-submit ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                  {isLoading ? 'Verifying...' : <>Verify & Access Portal <ShieldCheck size={18} /></>}
                </button>
              </form>
            </div>
          )}

        </div>
      </section>
    </div>
  );
};

export default Auth;
