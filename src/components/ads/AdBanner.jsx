import React from 'react';
import './AdBanner.css';
import { ExternalLink, Crown, Zap } from 'lucide-react';

const AdBanner = ({ type = 'horizontal', title, sponsor, image, desc, level = 'Standard' }) => {
  return (
    <div className={`ad-banner glass ${type} ${level.toLowerCase()}`}>
      <div className="ad-badge">
        {level === 'Featured' && <Crown size={12} />}
        {level === 'Boosted' && <Zap size={12} />}
        {level === 'Sponsored Post' ? 'Sponsored' : level}
      </div>
      <div className="ad-image-container">
        <img src={image} alt="Advertisement" className="ad-image" />
      </div>
      <div className="ad-content">
        <span className="ad-sponsor">{sponsor}</span>
        <h4 className="ad-title">{title}</h4>
        {desc && <p className="ad-desc">{desc}</p>}
        <button className="ad-cta">
          Learn More <ExternalLink size={14} />
        </button>
      </div>
    </div>
  );
};

export default AdBanner;
