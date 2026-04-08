import React, { useState } from 'react';
import { ShoppingBag, Search, Filter, Star, CheckCircle, ShieldCheck, Tag, ArrowRight, AlertOctagon, Plus, MapPin, Phone, Info, X, Smartphone, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../components/common/NotificationProvider';
import { useMarketplace } from '../context/MarketplaceContext';
import { usePayment } from '../context/PaymentContext';
import './Marketplace.css';

const Marketplace = () => {
  const { showNotification, addPersistentNotification } = useNotifications();
  const { listings, addListing, removeListing } = useMarketplace();
  const { initiatePayment } = usePayment();
  const [activeTab, setActiveTab] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [newListing, setNewListing] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    contact: '',
    category: 'Products',
    image: '',
    seller: 'User',
    phone: '',
    premiumType: 'None' // None, Boosted, Featured
  });

  const filteredListings = (listings || []).filter(p => {
    const pTitle = p?.title || p?.name || '';
    const pDesc = p?.description || p?.desc || '';
    const matchesTab = activeTab === 'All' || p.category === activeTab;
    const matchesSearch = pTitle.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          pDesc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getPremiumPrice = (type) => {
    if (type === 'Boosted') return '500';
    if (type === 'Featured') return '1,500';
    return '0';
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    
    if (newListing.premiumType !== 'None') {
      const price = getPremiumPrice(newListing.premiumType);
      const payment = await initiatePayment(price, `MKP-${newListing.title.substring(0, 5).toUpperCase()}`);
      
      if (!payment || payment.status !== 'SUCCESS') {
        showNotification("Payment failed. Listing created as standard.", "warning");
        addListing({...newListing, promoted: false, level: 'Standard'});
      } else {
        addListing({
          ...newListing, 
          promoted: true, 
          level: newListing.premiumType,
          verified: true 
        });
        showNotification(`${newListing.premiumType} listing published!`, "success");
      }
    } else {
      addListing({...newListing, promoted: false, level: 'Standard'});
      showNotification("Listing created successfully!", "success");
    }

    setNewListing({ title: '', description: '', price: '', location: '', contact: '', category: 'Products', image: '', seller: 'User', phone: '', premiumType: 'None' });
    setShowForm(false);
  };

  const handleBoostItem = async (product) => {
    const payment = await initiatePayment("500", `BST-${product.title.substring(0, 5).toUpperCase()}`);
    
    if (payment && payment.status === 'SUCCESS') {
      showNotification(`${product.title} has been boosted!`, "success");
    }
  };

  const handleBuy = (name, contact) => {
    showNotification(`Contact seller at ${contact} or check your dashboard for the full offer!`, "success");
    
    // Simulate someone else being interested
    setTimeout(() => {
      addPersistentNotification({
        title: 'New Interest',
        message: `A user is interested in your listing. Check your leads!`,
        type: 'social'
      });
    }, 5000);
  };

  return (
    <div className="marketplace-page">
      <div className="market-hero glass">
        <div className="hero-content">
          <h1 className="gradient-text">Muthwii Marketplace</h1>
          <p>The most trusted hub to buy, sell, and promote across Kenya.</p>
          <div className="market-search">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              placeholder="Search for products, services..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="search-btn">Find Deals</button>
          </div>
        </div>
      </div>

      <div className="market-controls">
        <div className="market-tabs">
          {['All', 'Products', 'Services', 'Rentals'].map(tab => (
            <button 
              key={tab} 
              className={`market-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <button className="create-listing-toggle" onClick={() => setShowForm(!showForm)}>
          {showForm ? <><X size={18} /> Close Form</> : <><Plus size={18} /> List Item</>}
        </button>
      </div>

      {showForm && (
        <div className="create-listing-section glass animate-fade-in">
          <h2 className="gradient-text">List Your Item</h2>
          <form onSubmit={handleCreateListing} className="listing-form">
            <div className="form-row">
              <div className="form-group flex-1">
                <label>Listing Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. MacBook Pro 2024" 
                  value={newListing.title}
                  onChange={(e) => setNewListing({...newListing, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group flex-1">
                <label>Category</label>
                <select 
                  value={newListing.category}
                  onChange={(e) => setNewListing({...newListing, category: e.target.value})}
                >
                  <option>Products</option>
                  <option>Services</option>
                  <option>Rentals</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label>Price (Ksh)</label>
                <input 
                  type="text" 
                  placeholder="e.g. 150,000" 
                  value={newListing.price}
                  onChange={(e) => setNewListing({...newListing, price: e.target.value})}
                  required
                />
              </div>
              <div className="form-group flex-1">
                <label>Image URL</label>
                <input 
                  type="text" 
                  placeholder="https://images.unsplash.com/..." 
                  value={newListing.image}
                  onChange={(e) => setNewListing({...newListing, image: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label><MapPin size={16} /> Location</label>
                <input 
                  type="text" 
                  placeholder="e.g. Nairobi, Kilimani" 
                  value={newListing.location}
                  onChange={(e) => setNewListing({...newListing, location: e.target.value})}
                  required
                />
              </div>
              <div className="form-group flex-1">
                <label><Phone size={16} /> Contact Info</label>
                <input 
                  type="text" 
                  placeholder="e.g. 07xx xxx xxx or email" 
                  value={newListing.contact}
                  onChange={(e) => setNewListing({...newListing, contact: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label><Smartphone size={16} /> M-Pesa Phone</label>
                <input 
                  type="tel" 
                  placeholder="07xx xxx xxx" 
                  value={newListing.phone}
                  onChange={(e) => setNewListing({...newListing, phone: e.target.value})}
                  required={newListing.premiumType !== 'None'}
                />
              </div>
              <div className="form-group flex-1">
                <label><Info size={16} /> Premium Options</label>
                <select 
                  value={newListing.premiumType}
                  onChange={(e) => setNewListing({...newListing, premiumType: e.target.value})}
                  className="premium-select"
                >
                  <option value="None">Standard (Free)</option>
                  <option value="Boosted">Boost Listing (Ksh 500)</option>
                  <option value="Featured">Feature on Home (Ksh 1,500)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea 
                rows="3" 
                placeholder="Give more details about what you're listing..."
                value={newListing.description}
                onChange={(e) => setNewListing({...newListing, description: e.target.value})}
                required
              ></textarea>
            </div>

            <button type="submit" className="submit-listing-btn">
              Publish Listing <ArrowRight size={18} />
            </button>
          </form>
        </div>
      )}

      <div className="market-safety-tip glass" style={{ marginBottom: '2rem' }}>
        <ShieldCheck size={18} className="safety-icon" />
        <span>Always look for the <b>Verified</b> badge and meet in public places.</span>
      </div>

      <div className="product-grid">
        {filteredListings.map(product => (
          <Link 
            to={`/listing/${product.id}`} 
            key={product.id} 
            className={`product-card glass ${product.promoted ? 'promoted' : ''}`}
            style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            {product.promoted && <div className="promoted-badge"><Star size={12} fill="currentColor" /> PROMOTED</div>}
            <div className="product-image">
              <img src={product.image} alt={product.title} />
              <div className="product-tag">{product.category}</div>
            </div>
            <div className="product-info">
              <div className="product-category-row">
                <span className="product-category">{product.category}</span>
                <span className="product-date">{new Date(product.date).toLocaleDateString()}</span>
              </div>
              <h3 className="product-name">{product?.title || product?.name || 'Untitled'}</h3>
              <p className="product-desc-short">{(product?.description || product?.desc || '').substring(0, 80)}...</p>
              <div className="product-price">Ksh {product?.price || '0'}</div>
              
              <div className="listing-details">
                <div className="detail-item">
                  <MapPin size={14} /> {product?.location || 'General'}
                </div>
                <div className="detail-item">
                  <Phone size={14} /> {product?.contact || 'N/A'}
                </div>
              </div>

              <div className="product-seller">
                <span>By {product.seller}</span>
                {product.verified && <CheckCircle size={14} className="verified-icon" title="Verified Seller" />}
              </div>

              <div className="product-actions">
                <div className="buy-btn">
                  View Details <ArrowRight size={16} />
                </div>
                <div className="card-utility-actions">
                  <button className="boost-mini-btn" onClick={(e) => { e.preventDefault(); handleBoostItem(product); }} title="Boost this listing">
                    <Zap size={16} fill={product.promoted ? "currentColor" : "none"} />
                  </button>
                  <button className="save-btn" onClick={(e) => { e.preventDefault(); showNotification("Added to watchlist.", "info"); }}>
                    <Tag size={16} />
                  </button>
                  <button className="report-btn" onClick={(e) => { e.preventDefault(); removeListing(product.id); }}>
                    <AlertOctagon size={16} />
                  </button>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {!showForm && (
        <div className="sell-cta glass">
          <div className="sell-info">
            <h2>Ready to sell?</h2>
            <p>Join thousands of businesses reaching customers on Muthwii Hub.</p>
          </div>
          <button className="start-selling-btn" onClick={() => setShowForm(true)}>
            Start Selling Today
          </button>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
