import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, MapPin, DollarSign, AlignLeft, Sparkles, Rocket, Building, Target, Layers, ArrowRight, Bookmark, Send, Clock } from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { useNotifications } from '../components/common/NotificationProvider';
import { usePayment } from '../context/PaymentContext';
import './PostJob.css';

const PostJob = () => {
  const { postJob } = useJobs();
  const { showNotification } = useNotifications();
  const { initiatePayment } = usePayment();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    salary: '',
    type: 'Full-Time',
    category: 'Tech',
    description: '',
    requirements: '',
    featured: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    try {
      setIsSubmitting(true);
      const amount = formData.featured ? 5000 : 2500;
      showNotification("Initializing secure payment...", "info");
      
      const payment = await initiatePayment(amount, 'Premium Job Posting');
      
      if (payment && payment.status === 'SUCCESS') {
        const result = postJob(formData);
        if (result) {
          showNotification("Success! Your job listing has been published.", "success");
          setTimeout(() => navigate('/jobs'), 1500);
        } else {
          showNotification("Database Error: Failed to save job listing.", "error");
          setIsSubmitting(false);
        }
      } else {
        showNotification("Payment Cancelled or Failed. Listing not published.", "error");
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error("Submission Error:", err);
      showNotification("An unexpected error occurred. Please try again.", "error");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="post-job-page animate-fade-in">
      <div className="post-job-hero glass">
        <h1 className="gradient-text">Hire The Best Talent</h1>
        <p>Connecting Kenya's brightest minds with 2026's most ambitious opportunities.</p>
        <div className="hero-dots"></div>
      </div>

      <div className="post-job-layout">
        <form className="post-job-form" onSubmit={handleSubmit}>
          
          {/* SECTION 1: ROLE IDENTITY */}
          <div className="form-group-card glass-glow">
            <h3><Briefcase size={22} className="accent-icon" /> Role Identity</h3>
            <div className="form-grid">
              <div className="input-field-wrapper">
                <label>Job Title</label>
                <input 
                  type="text" 
                  className="premium-input" 
                  placeholder="e.g. Lead AI Engineer" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div className="input-field-wrapper">
                <label>Company Name</label>
                <input 
                  type="text" 
                  className="premium-input" 
                  placeholder="e.g. Muthwii Inc" 
                  value={formData.company}
                  onChange={(e) => setFormData({...formData, company: e.target.value})}
                  required
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: LOGISTICS & COMPENSATION */}
          <div className="form-group-card glass-glow">
            <h3><Target size={22} className="accent-icon" /> Logistics & Compensation</h3>
            <div className="form-grid">
              <div className="input-field-wrapper">
                <label>Work Location</label>
                <input 
                  type="text" 
                  className="premium-input" 
                  placeholder="e.g. Nairobi, Kenya / Hybrid" 
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  required
                />
              </div>
              <div className="input-field-wrapper">
                <label>Salary Range (Monthly)</label>
                <input 
                  type="text" 
                  className="premium-input" 
                  placeholder="e.g. Ksh 150,000 - 250,000" 
                  value={formData.salary}
                  onChange={(e) => setFormData({...formData, salary: e.target.value})}
                  required
                />
              </div>
              <div className="input-field-wrapper">
                <label>Job Category</label>
                <select 
                  className="premium-input"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option>Tech</option>
                  <option>Finance</option>
                  <option>Marketing</option>
                  <option>Healthcare</option>
                  <option>Creative</option>
                </select>
              </div>
              <div className="input-field-wrapper">
                <label>Employment Type</label>
                <select 
                  className="premium-input"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option>Full-Time</option>
                  <option>Contract</option>
                  <option>Remote</option>
                  <option>Internship</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 3: DESCRIPTION */}
          <div className="form-group-card glass-glow">
            <h3><AlignLeft size={22} className="accent-icon" /> Detailed Overview</h3>
            <div className="input-field-wrapper">
              <label>Role Description & Summary</label>
              <textarea 
                className="premium-input premium-textarea" 
                placeholder="Describe the mission and daily responsibilities..." 
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>
          </div>

          {/* SECTION 4: PREMIUM UPGRADE */}
          <div className={`form-group-card premium-feature-card ${formData.featured ? 'active' : ''}`}>
            <div className="feature-toggle-row">
              <div className="feature-info">
                <h3 style={{ marginBottom: '0.5rem' }}>
                  <Sparkles size={24} className="sparkle" /> Feature This Role
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Boost visibility by 400% with top-of-feed placement and a prestigious border.
                </p>
              </div>
              <div 
                className={`custom-toggle ${formData.featured ? 'on' : 'off'}`}
                onClick={() => setFormData({...formData, featured: !formData.featured})}
              >
                <div className="toggle-slider"></div>
              </div>
            </div>
          </div>

          <button type="submit" className={`submit-job-btn ${isSubmitting ? 'loading' : ''}`} disabled={isSubmitting}>
            {isSubmitting ? 'Processing Payment...' : 'Publish Job Listing'} 
            {!isSubmitting && <ArrowRight size={22} />}
          </button>
        </form>

        {/* SIDEBAR PREVIEW */}
        <div className="post-job-sidebar">
          <div className="preview-container">
            <h4>Live Feed Preview</h4>
            <div className={`job-card glass ${formData.featured ? 'sponsored featured-glow' : ''}`}>
              {formData.featured && <div className="sponsored-label">FEATURED</div>}
              <div className="job-card-header" style={{ marginBottom: '1rem' }}>
                <div className="job-company-logo">
                  {formData.company ? formData.company.charAt(0) : '?'}
                </div>
                <div className="job-title-info">
                  <h3 style={{ fontSize: '1.2rem' }}>{formData.title || 'Job Title Placeholder'}</h3>
                  <p className="company-name">{formData.company || 'Company Name'}</p>
                </div>
                <button className="bookmark-btn">
                  <Bookmark size={18} />
                </button>
              </div>
              <div className="job-details" style={{ marginBottom: '1.5rem', gap: '1rem' }}>
                <span className="job-detail"><MapPin size={14} /> {formData.location || 'Location'}</span>
                <span className="job-detail"><Clock size={14} /> {formData.type}</span>
                <span className="job-detail"><DollarSign size={14} /> {formData.salary || 'Salary Range'}</span>
              </div>
              <div className="job-card-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                <span className="posted-time">Posted today</span>
                <button className="apply-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                  View Details <Send size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="pricing-summary glass">
            <h4>Billing Summary</h4>
            <div className="billing-row">
              <span>Standard Posting</span>
              <span>Ksh 2,500</span>
            </div>
            {formData.featured && (
              <div className="billing-row highlight">
                <span>Featured Boost</span>
                <span>Ksh 2,500</span>
              </div>
            )}
            <div className="total-row">
              <span>Total due</span>
              <span>Ksh {formData.featured ? '5,000' : '2,500'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
