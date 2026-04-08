import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Briefcase, MapPin, Clock, DollarSign, Calendar, ChevronLeft, Send, Upload, Users, Mail, Phone, User, MessageSquare } from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { useNotifications } from '../components/common/NotificationProvider';
import { useMessages } from '../context/MessageContext';
import { sendApplicationConfirmation, sendEmployerNotification } from '../services/EmailService';
import { initEmailService } from '../services/EmailService';
import './ArticleDetail.css';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, applyForJob } = useJobs();
  const { showNotification } = useNotifications();
  const { startConversation } = useMessages();
  const [job, setJob] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef(null);
  const [applicationData, setApplicationData] = useState({
    name: '',
    email: '',
    phone: '',
    coverLetter: '',
    resumeName: ''
  });

  // Hook email service into notifications
  const { showNotification: notify } = useNotifications();
  useEffect(() => { initEmailService(notify); }, [notify]);

  useEffect(() => {
    const found = jobs.find(j => j.id === id);
    if (found) setJob(found);
  }, [id, jobs]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showNotification("File is too large. Please select a file under 5MB.", "error");
        return;
      }
      setIsUploading(true);
      // Simulate real-time upload delay
      setTimeout(() => {
        setApplicationData({ ...applicationData, resumeName: file.name });
        setIsUploading(false);
        showNotification("CV uploaded successfully!", "success");
      }, 1200);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applicationData.resumeName) {
      showNotification("Please upload your CV before submitting.", "error");
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);

    // Simulate brief processing
    await new Promise(r => setTimeout(r, 900));

    applyForJob(id, applicationData);

    // Send simulated emails
    sendApplicationConfirmation(job.title, applicationData.name, applicationData.email);
    sendEmployerNotification(job.title, applicationData.name);

    // Start a conversation thread with the employer
    startConversation(
      { name: job.company, avatar: job.company.charAt(0), role: 'Employer', verified: true },
      job.title,
      `Hi, my name is ${applicationData.name}. I just applied for the ${job.title} role and would love to discuss further. ${applicationData.coverLetter.slice(0, 120)}`
    );

    setIsSubmitting(false);
    setShowApplyModal(false);
    showNotification('✅ Application submitted! Check your Messages for employer contact.', 'success');
  };

  if (!job) return <div className="loading">Finding job details...</div>;

  return (
    <div className="article-detail-page animate-fade-in">
      <button className="back-btn" onClick={() => navigate('/jobs')}>
        <ChevronLeft size={20} /> Back to Job Board
      </button>

      <div className="article-container glass">
        <div className="job-header-detailed">
          <div className="job-meta-top">
            <span className={`status-pill ${job.type}`}>{job.type}</span>
            {job.sponsored && <span className="sponsored-tag">FEATURED</span>}
            {job.applicants > 0 && (
              <span className="applicants-pill">
                <Users size={13} /> {job.applicants} applicants
              </span>
            )}
          </div>
          <h1>{job.title}</h1>
          <div className="article-author">
            <div className="author-avatar">{job.company.charAt(0)}</div>
            <div className="author-info">
              <div className="author-name">{job.company}</div>
              <div className="publish-date"><Calendar size={14} /> Posted {new Date(job.posted).toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        <div className="job-quick-stats glass">
          <div className="stat"><MapPin size={18} /><span>{job.location}</span></div>
          <div className="stat"><DollarSign size={18} /><span>{job.salary}</span></div>
          <div className="stat"><Briefcase size={18} /><span>{job.category}</span></div>
          <div className="stat"><Clock size={18} /><span>{job.type}</span></div>
        </div>

        <div className="article-content">
          <h3>About the Role</h3>
          <p>{job.description}</p>

          <h3>Key Requirements</h3>
          <ul>
            <li>Proven experience in {job.category} or similar field.</li>
            <li>Strong communication and problem-solving skills.</li>
            <li>Ability to work in a {job.type === 'Remote' ? 'distributed' : 'modern'} environment.</li>
            <li>Passionate about driving innovation in the Kenyan tech landscape.</li>
          </ul>

          <div className="job-apply-section">
            <button className="apply-now-btn-large" onClick={() => setShowApplyModal(true)}>
              Apply for this Position <Send size={20} />
            </button>
            <button className="msg-employer-btn" onClick={() => navigate('/messages')}>
              <MessageSquare size={18} /> Message Employer
            </button>
          </div>
        </div>
      </div>

      {showApplyModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowApplyModal(false)}>
          <div className="modal-content glass animate-fade-in" style={{ maxWidth: '560px' }}>
            <h2>Apply for {job.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              at {job.company}
            </p>
            <form onSubmit={handleApply}>
              {/* Applicant Info */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label><User size={14} /> Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    value={applicationData.name}
                    onChange={(e) => setApplicationData({ ...applicationData, name: e.target.value })}
                    className="modal-input"
                  />
                </div>
                <div className="form-group">
                  <label><Phone size={14} /> Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="+254 7XX XXX XXX"
                    value={applicationData.phone}
                    onChange={(e) => setApplicationData({ ...applicationData, phone: e.target.value })}
                    className="modal-input"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label><Mail size={14} /> Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="your@email.com"
                  value={applicationData.email}
                  onChange={(e) => setApplicationData({ ...applicationData, email: e.target.value })}
                  className="modal-input"
                />
              </div>

              <div 
                className={`upload-section glass ${isUploading ? 'uploading' : ''}`} 
                style={{ marginBottom: '1rem', position: 'relative' }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx"
                  style={{ display: 'none' }}
                />
                <Upload size={24} className={isUploading ? 'pulse-icon' : ''} />
                <p>
                  {isUploading 
                    ? 'Uploading securely...' 
                    : 'Click to upload your resume (PDF, DOCX)'}
                </p>
                {applicationData.resumeName && !isUploading && (
                  <div className="file-name" style={{ color: '#22c55e', fontWeight: 'bold' }}>
                    ✓ {applicationData.resumeName}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Cover Letter / Introduction</label>
                <textarea
                  required
                  placeholder="Why are you a great fit for this role?"
                  value={applicationData.coverLetter}
                  onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                  style={{ minHeight: '130px' }}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowApplyModal(false)}>Cancel</button>
                <button type="submit" className={`submit-btn ${isSubmitting ? 'loading' : ''}`} disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
