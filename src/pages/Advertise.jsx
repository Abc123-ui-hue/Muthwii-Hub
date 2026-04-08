import React, { useState } from 'react';
import { DollarSign, CheckCircle, BarChart, Rocket, Upload, Calendar, Tag, ShieldCheck, Smartphone } from 'lucide-react';
import { useNotifications } from '../components/common/NotificationProvider';
import { useAds } from '../context/AdContext';
import { usePayment } from '../context/PaymentContext';
import { useNavigate } from 'react-router-dom';
import './Advertise.css';

const Advertise = () => {
  const { showNotification, addPersistentNotification } = useNotifications();
  const { addAd } = useAds();
  const { initiatePayment } = usePayment();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const plans = [
    {
      title: "Starter Banner",
      price: "490",
      period: "/week",
      features: ["Home Feed Banner", "Standard Analytics", "7 Days Duration"],
      icon: <Rocket className="plan-icon" />,
      type: "Home Banner",
      level: "Standard"
    },
    {
      title: "Premium Hub",
      price: "1,490",
      period: "/month",
      features: ["Sidebar Sticky Ad", "Full Performance Dashboard", "30 Days Duration"],
      icon: <BarChart className="plan-icon highlight" />,
      featured: true,
      type: "Sidebar Ad",
      level: "Boosted"
    },
    {
      title: "Sponsored Story",
      price: "2,990",
      period: "/story",
      features: ["Full Article Coverage", "In-Feed Placement", "Permanent SEO Link"],
      icon: <CheckCircle className="plan-icon" />,
      type: "Sponsored Post",
      level: "Featured"
    }
  ];

  const [adRequest, setAdRequest] = useState({
    businessName: '',
    email: '',
    phone: '',
    title: '',
    desc: '',
    image: '',
    category: 'News',
    type: 'Home Banner',
    level: 'Standard',
    duration: '7'
  });

  const handlePlanSelect = (plan) => {
    setAdRequest({
      ...adRequest,
      type: plan.type,
      level: plan.level,
      duration: plan.period.includes('week') ? '7' : '30'
    });
    showNotification(`Selected ${plan.title} plan. Please fill in your campaign details.`, "info");
    document.getElementById('ad-form-section').scrollIntoView({ behavior: 'smooth' });
  };

  const handleAdSubmit = async (e) => {
    e.preventDefault();
    
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      const selectedPlanData = plans.find(p => p.level === adRequest.level);
      const price = selectedPlanData ? selectedPlanData.price : "1,000";

      const payment = await initiatePayment(price, `AD-${adRequest.businessName.substring(0, 5).toUpperCase()}`);

      if (payment && payment.status === 'SUCCESS') {
        addAd({
          sponsor: adRequest.businessName,
          title: adRequest.title,
          desc: adRequest.desc,
          image: adRequest.image,
          category: adRequest.category,
          type: adRequest.type,
          level: adRequest.level,
          duration: adRequest.duration
        });

        showNotification("Advertisement posted successfully! Your campaign is now live.", "success");
        
        // Simulate Backend Approval process
        setTimeout(() => {
          addPersistentNotification({
            title: 'Ad Approved',
            message: `Your campaign "${adRequest.title}" has been reviewed and approved by the moderator team.`,
            type: 'ad'
          });
        }, 15000);

        setTimeout(() => navigate('/'), 1500);
      } else {
        showNotification("Payment failed. Please try again or contact support.", "error");
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error("Ad Submission Error:", err);
      showNotification("An unexpected error occurred. Please try again.", "error");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="advertise-page">
      <div className="advertise-header">
        <h1 className="gradient-text">Advertise with Muthwii Hub</h1>
        <p>Get your brand in front of millions of active readers and trending topic seekers.</p>
      </div>

      <div className="plans-grid">
        {plans.map((plan, idx) => (
          <div key={idx} className={`plan-card glass ${plan.featured ? 'featured' : ''}`}>
            {plan.featured && <div className="featured-tag">MOST POPULAR</div>}
            <div className="plan-header">
              {plan.icon}
              <h3>{plan.title}</h3>
              <div className="price">
                <span className="amount">{plan.price}</span>
                <span className="period">{plan.period}</span>
              </div>
            </div>
            <ul className="plan-features">
              {plan.features.map((f, i) => (
                <li key={i}><ShieldCheck size={16} /> {f}</li>
              ))}
            </ul>
            <button 
              className="plan-cta" 
              onClick={() => handlePlanSelect(plan)}
            >
              Select Plan
            </button>
          </div>
        ))}
      </div>

      <div id="ad-form-section" className="ad-request-section glass">
        <h2 className="gradient-text">Create Your Campaign</h2>
        <p>Complete the details below to launch your advertisement on Muthwii Hub.</p>
        
        <form onSubmit={handleAdSubmit} className="ad-form">
          <div className="form-row">
            <div className="form-group flex-1">
              <label><Tag size={16} /> Business Name</label>
              <input 
                type="text" 
                placeholder="Your Company Ltd" 
                value={adRequest.businessName}
                onChange={(e) => setAdRequest({...adRequest, businessName: e.target.value})}
                required
              />
            </div>
            <div className="form-group flex-1">
              <label>Contact Email</label>
              <input 
                type="email" 
                placeholder="contact@company.com" 
                value={adRequest.email}
                onChange={(e) => setAdRequest({...adRequest, email: e.target.value})}
                required
              />
            </div>
            <div className="form-group flex-1">
              <label><Smartphone size={16} /> M-Pesa Phone</label>
              <input 
                type="tel" 
                placeholder="07xx xxx xxx" 
                value={adRequest.phone}
                onChange={(e) => setAdRequest({...adRequest, phone: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label>Ad Title</label>
              <input 
                type="text" 
                placeholder="Catchy Headline..." 
                value={adRequest.title}
                onChange={(e) => setAdRequest({...adRequest, title: e.target.value})}
                required
              />
            </div>
            <div className="form-group flex-1">
              <label><Upload size={16} /> Media URL (Image/Video)</label>
              <input 
                type="text" 
                placeholder="https://images.unsplash.com/..." 
                value={adRequest.image}
                onChange={(e) => setAdRequest({...adRequest, image: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label>Target Category</label>
              <select 
                value={adRequest.category}
                onChange={(e) => setAdRequest({...adRequest, category: e.target.value})}
              >
                <option>All</option>
                <option>News</option>
                <option>Business</option>
                <option>Jobs</option>
                <option>Entertainment</option>
              </select>
            </div>
            <div className="form-group flex-1">
              <label><Calendar size={16} /> Duration (Days)</label>
              <select 
                value={adRequest.duration}
                onChange={(e) => setAdRequest({...adRequest, duration: e.target.value})}
              >
                <option value="7">7 Days (Standard)</option>
                <option value="30">30 Days (Premium)</option>
                <option value="90">90 Days (Enterprise)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Campaign Description</label>
            <textarea 
              rows="4" 
              placeholder="Detailed description of your promotion..."
              value={adRequest.desc}
              onChange={(e) => setAdRequest({...adRequest, desc: e.target.value})}
              required
            ></textarea>
          </div>

          <div className="form-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px' }}>
            <div style={{ flex: 1 }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Campaign Level:</span>
              <div style={{ fontWeight: 'bold', color: 'var(--accent-blue)' }}>{adRequest.type} • {adRequest.level}</div>
            </div>
            <button type="submit" className={`plan-cta ${isSubmitting ? 'loading' : ''}`} disabled={isSubmitting} style={{ flex: 2, padding: '1rem' }}>
              {isSubmitting ? 'Processing Payment...' : 'Launch Campaign Now'}
            </button>
          </div>
        </form>
      </div>

      <div className="contact-special glass">
        <h3>Need a custom enterprise package?</h3>
        <p>We offer tailored advertising solutions for large brands and sustained media campaigns.</p>
        <button 
          className="contact-btn"
          onClick={() => showNotification("Contacting sales team... Opening secure channel.", "info")}
        >
          Speak with a Consultant
        </button>
      </div>
    </div>
  );
};

export default Advertise;
