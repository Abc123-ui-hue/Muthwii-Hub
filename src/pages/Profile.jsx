import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useAds } from '../context/AdContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useJobs } from '../context/JobContext';
import { User, Calendar, MapPin, Package, Zap, ExternalLink, Clock, Briefcase, FileText } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const { ads } = useAds();
  const { listings } = useMarketplace();
  const { jobs, getUserApplications } = useJobs();

  if (!user) return <div className="profile-error">Please login to view your profile</div>;

  // Filter items owned by this user
  const myAds = ads.filter(ad => ad.user_id === user.id);
  const myListings = listings.filter(l => l.user_id === user.id);
  const myJobs = jobs.filter(j => j.user_id === user.id);
  const myApplications = getUserApplications(user.id);

  return (
    <div className="profile-page animate-fade-in">
      <div className="profile-header glass">
        <div className="profile-info-main">
          <div className="profile-avatar-large">
            <User size={60} />
          </div>
          <div className="profile-text">
            <h1>{user.username}</h1>
            <p className="profile-email">{user.email}</p>
            <div className="profile-meta">
              <span className="meta-item">
                <Calendar size={16} />
                Joined March 2026
              </span>
              <span className="meta-item">
                <MapPin size={16} />
                Nairobi, Kenya
              </span>
            </div>
          </div>
        </div>
        <div className="profile-stats">
          <div className="stat-box">
            <span className="stat-value">{myAds.length}</span>
            <span className="stat-label">Active Ads</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{myListings.length}</span>
            <span className="stat-label">Listings</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{myJobs.length}</span>
            <span className="stat-label">Jobs Posted</span>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <section className="profile-section glass">
          <div className="section-header">
            <h2><Zap size={20} /> My Advertisements</h2>
          </div>
          <div className="profile-grid">
            {myAds.length > 0 ? myAds.map(ad => (
              <div key={ad.id} className="profile-item-card glass">
                <div className="item-status" data-status={ad.status}>{ad.status}</div>
                <h3>{ad.title}</h3>
                <div className="item-meta">
                  <span><Clock size={14} /> Exp: {new Date(ad.expiryDate).toLocaleDateString()}</span>
                  <span><ExternalLink size={14} /> {ad.type}</span>
                </div>
              </div>
            )) : (
              <p className="no-items">You haven't posted any ads yet.</p>
            )}
          </div>
        </section>

        <section className="profile-section glass">
          <div className="section-header">
            <h2><Package size={20} /> My Marketplace Listings</h2>
          </div>
          <div className="profile-grid">
            {myListings.length > 0 ? myListings.map(item => (
              <div key={item.id} className="profile-item-card glass">
                <div className="item-price">Ksh {item.price}</div>
                <h3>{item.title}</h3>
                <div className="item-meta">
                  <span><Clock size={14} /> {item.category}</span>
                  <span><MapPin size={14} /> {item.location}</span>
                </div>
              </div>
            )) : (
              <p className="no-items">You haven't listed any products yet.</p>
            )}
          </div>
        </section>

        <section className="profile-section glass">
          <div className="section-header">
            <h2><Briefcase size={20} /> My Job Postings</h2>
          </div>
          <div className="profile-grid">
            {myJobs.length > 0 ? myJobs.map(job => (
              <div key={job.id} className="profile-item-card glass">
                <div className="item-status" data-status={job.status}>{job.status}</div>
                <h3>{job.title}</h3>
                <div className="item-meta">
                  <span><Clock size={14} /> Posted: {new Date(job.posted).toLocaleDateString()}</span>
                  <span><MapPin size={14} /> {job.location}</span>
                </div>
              </div>
            )) : (
              <p className="no-items">You haven't posted any jobs yet.</p>
            )}
          </div>
        </section>

        <section className="profile-section glass">
          <div className="section-header">
            <h2><FileText size={20} /> My Applications</h2>
          </div>
          <div className="profile-grid">
            {myApplications.length > 0 ? myApplications.map(app => {
              const job = jobs.find(j => j.id === app.job_id);
              return (
                <div key={app.id} className="profile-item-card glass">
                  <div className="item-status" data-status={app.status}>{app.status}</div>
                  <h3>{job ? job.title : 'Deleted Job'}</h3>
                  <div className="item-meta">
                    <span><Clock size={14} /> Applied: {new Date(app.date).toLocaleDateString()}</span>
                    <span><Briefcase size={14} /> {job ? job.company : 'N/A'}</span>
                  </div>
                </div>
              );
            }) : (
              <p className="no-items">You haven't applied for any jobs yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
