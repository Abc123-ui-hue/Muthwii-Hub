import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, MapPin, Clock, DollarSign, Search, Filter, Bookmark, BookmarkCheck, Send, Sparkles, PlusCircle, Users } from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { useNotifications } from '../components/common/NotificationProvider';
import './JobBoard.css';

const JobBoard = () => {
  const navigate = useNavigate();
  const { jobs, isJobSaved, toggleSaveJob } = useJobs();
  const { showNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState('All');
  const [viewMode, setViewMode] = useState('browse'); // 'browse' | 'saved'
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const allFiltered = jobs
    .filter(j => activeTab === 'All' || j.category === activeTab)
    .filter(j =>
      j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.company.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const savedFiltered = jobs.filter(j => isJobSaved(j.id));

  const displayJobs = viewMode === 'saved' ? savedFiltered : allFiltered;

  const handleSearch = () => {
    setSearchQuery(searchInput);
    showNotification(`Showing results for "${searchInput}"`, 'info');
  };

  return (
    <div className="job-board-page animate-fade-in">
      <div className="job-hero glass">
        <h1 className="gradient-text">Muthwii Careers</h1>
        <p>Connecting Kenya's brightest talent with 2026's top opportunities.</p>
        <div className="job-search-box">
          <div className="search-input">
            <Search size={20} />
            <input
              type="text"
              placeholder="Job title, keywords, or company..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <div className="search-input">
            <MapPin size={20} />
            <input type="text" placeholder="Location..." readOnly value="Nairobi / Remote" />
          </div>
          <button className="job-find-btn" onClick={handleSearch}>Search Jobs</button>
        </div>

        {/* View Mode Toggle */}
        <div className="job-view-toggle">
          <button
            className={`view-toggle-btn ${viewMode === 'browse' ? 'active' : ''}`}
            onClick={() => setViewMode('browse')}
          >
            <Briefcase size={16} /> Browse Jobs
          </button>
          <button
            className={`view-toggle-btn ${viewMode === 'saved' ? 'active' : ''}`}
            onClick={() => setViewMode('saved')}
          >
            <Bookmark size={16} /> Saved Jobs
            {savedFiltered.length > 0 && (
              <span className="saved-count-badge">{savedFiltered.length}</span>
            )}
          </button>
        </div>
      </div>

      <div className="job-container">
        <div className="job-filters">
          {viewMode === 'browse' && (
            <div className="filter-group">
              <h3>Category</h3>
              <div className="filter-options">
                {['All', 'Tech', 'Marketing', 'Engineering', 'Finance', 'Healthcare'].map(cat => (
                  <button
                    key={cat}
                    className={`filter-tab ${activeTab === cat ? 'active' : ''}`}
                    onClick={() => setActiveTab(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="post-job-card glass">
            <Sparkles className="sparkle-icon" />
            <h4>Are you hiring?</h4>
            <p>Post your job to our network of over 1M users.</p>
            <button className="post-job-btn" onClick={() => navigate('/jobs/post')}>
              Post a Job <PlusCircle size={18} />
            </button>
          </div>
        </div>

        <div className="job-list">
          {displayJobs.length === 0 ? (
            <div className="no-results glass">
              {viewMode === 'saved'
                ? <p>You haven't saved any jobs yet. Click the bookmark icon on a job to save it.</p>
                : <p>No jobs found matching your criteria. Try adjusting your filters.</p>
              }
            </div>
          ) : displayJobs.map(job => (
            <div key={job.id} className={`job-card glass ${job.sponsored ? 'sponsored' : ''}`}>
              {job.sponsored && <div className="sponsored-label">FEATURED</div>}
              <div className="job-card-header">
                <div className="job-company-logo">
                  {job.company.charAt(0)}
                </div>
                <div className="job-title-info">
                  <h3 onClick={() => navigate(`/job/${job.id}`)} style={{ cursor: 'pointer' }}>{job.title}</h3>
                  <p className="company-name">{job.company}</p>
                </div>
                <button
                  className={`bookmark-btn ${isJobSaved(job.id) ? 'saved' : ''}`}
                  onClick={() => toggleSaveJob(job.id)}
                  title={isJobSaved(job.id) ? 'Remove from saved' : 'Save job'}
                >
                  {isJobSaved(job.id)
                    ? <BookmarkCheck size={18} />
                    : <Bookmark size={18} />
                  }
                </button>
              </div>

              <div className="job-details">
                <span className="job-detail"><MapPin size={14} /> {job.location}</span>
                <span className="job-detail"><Clock size={14} /> {job.type}</span>
                <span className="job-detail"><DollarSign size={14} /> {job.salary}</span>
                {job.applicants > 0 && (
                  <span className="job-detail applicants-tag">
                    <Users size={14} /> {job.applicants} applicants
                  </span>
                )}
              </div>

              <div className="job-card-footer">
                <span className="posted-time">
                  {new Date(job.posted).toLocaleDateString() === new Date().toLocaleDateString()
                    ? 'Posted today'
                    : `Posted ${new Date(job.posted).toLocaleDateString()}`}
                </span>
                <button className="apply-btn" onClick={() => navigate(`/job/${job.id}`)}>
                  View Details <Send size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JobBoard;
