import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotifications } from '../components/common/NotificationProvider';
import { 
  MapPin, Phone, Star, CheckCircle, ArrowLeft, 
  Share2, MessageSquare, Shield, ExternalLink,
  Tag, Calendar, User
} from 'lucide-react';
import './ListingDetail.css';

const ListingDetail = () => {
  const { id } = useParams();
  const { listings } = useMarketplace();
  const { showNotification } = useNotifications();

  const listing = listings.find(l => l.id === id);

  if (!listing) {
    return (
      <div className="listing-detail-notfound glass">
        <h2>Listing Not Found</h2>
        <p>This item may have been removed or the link is incorrect.</p>
        <Link to="/marketplace" className="back-btn">
          <ArrowLeft size={18} /> Back to Marketplace
        </Link>
      </div>
    );
  }

  const phoneFormatted = listing.contact?.replace(/\s/g, '');
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(listing.location || '')}`;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: listing.title, text: `Check out this listing on Muthwii Hub: ${listing.title}`, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      showNotification('Link copied to clipboard!', 'success');
    }
  };

  const handleMessage = () => {
    const waMessage = encodeURIComponent(`Hi, I'm interested in your listing: "${listing.title}" on Muthwii Hub.`);
    const waUrl = `https://wa.me/${phoneFormatted?.replace(/^0/, '254')}?text=${waMessage}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="listing-detail-page animate-fade-in">
      <div className="listing-detail-back">
        <Link to="/marketplace" className="back-link">
          <ArrowLeft size={18} /> Back to Marketplace
        </Link>
      </div>

      <div className="listing-detail-layout">
        {/* Image Section */}
        <div className="listing-image-container glass">
          {listing.promoted && (
            <div className="listing-promoted-badge">
              <Star size={14} fill="currentColor" /> PROMOTED
            </div>
          )}
          <img src={listing.image} alt={listing.title} className="listing-full-image" />
        </div>

        {/* Info Section */}
        <div className="listing-info-panel">
          {/* Title & Verification */}
          <div className="listing-title-row">
            <div>
              <span className="listing-category-tag">{listing.category}</span>
              <h1 className="listing-title">{listing.title}</h1>
            </div>
            {listing.verified && (
              <div className="verified-badge" title="Verified Seller">
                <Shield size={16} /> Verified
              </div>
            )}
          </div>

          {/* Price */}
          <div className="listing-price-display">
            <span className="price-label">Asking Price</span>
            <span className="price-amount">Ksh {listing.price}</span>
          </div>

          {/* Seller Info */}
          <div className="listing-seller-card glass-subtle">
            <div className="seller-avatar">{listing.seller?.[0] || 'S'}</div>
            <div className="seller-info">
              <div className="seller-name">
                <User size={14} /> {listing.seller || 'Anonymous Seller'}
                {listing.verified && <CheckCircle size={14} className="seller-verified-icon" />}
              </div>
              <div className="seller-meta">
                <Tag size={12} /> {listing.category}
                <Calendar size={12} /> {listing.date ? new Date(listing.date).toLocaleDateString() : 'Recently listed'}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="listing-description-section">
            <h3>About This Listing</h3>
            <p>{listing.description || listing.desc || 'No description provided.'}</p>
          </div>

          {/* Contact Details */}
          <div className="listing-contact-section">
            <h3>Contact & Location</h3>
            
            {listing.location && (
              <a 
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-action-row location-row"
              >
                <div className="contact-icon-wrap location">
                  <MapPin size={20} />
                </div>
                <div className="contact-info">
                  <span className="contact-label">Location</span>
                  <span className="contact-value">{listing.location}</span>
                </div>
                <ExternalLink size={16} className="external-icon" />
              </a>
            )}

            {listing.contact && (
              <a 
                href={`tel:${phoneFormatted}`}
                className="contact-action-row phone-row"
              >
                <div className="contact-icon-wrap phone">
                  <Phone size={20} />
                </div>
                <div className="contact-info">
                  <span className="contact-label">Phone Number</span>
                  <span className="contact-value">{listing.contact}</span>
                </div>
                <span className="tap-to-call">Tap to Call</span>
              </a>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="listing-cta-grid">
            <a 
              href={`tel:${phoneFormatted}`}
              className="cta-btn cta-call"
            >
              <Phone size={18} /> Call Seller
            </a>
            <button 
              className="cta-btn cta-whatsapp"
              onClick={handleMessage}
            >
              <MessageSquare size={18} /> WhatsApp
            </button>
            <button 
              className="cta-btn cta-share"
              onClick={handleShare}
            >
              <Share2 size={18} /> Share
            </button>
          </div>

          {/* Safety Notice */}
          <div className="listing-safety-notice">
            <Shield size={16} />
            <p>Safety Tip: Always meet in a public place and verify the item before paying. Muthwii Hub does not handle payments for marketplace items.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
