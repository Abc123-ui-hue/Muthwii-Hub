import { Flame, Globe, Briefcase, Music, ShoppingBag, DollarSign, MessageSquare, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useNotifications } from '../common/NotificationProvider';
import { useAds } from '../../context/AdContext';
import { useNews } from '../../context/NewsContext';
import { useJobs } from '../../context/JobContext';
import { useMessages } from '../../context/MessageContext';
import './Sidebar.css';
import AdBanner from '../ads/AdBanner';

const Sidebar = ({ activeCategory, onCategoryChange, isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showNotification } = useNotifications();
  const { ads } = useAds();
  const { articles } = useNews();
  const { jobs } = useJobs();
  const { totalUnread } = useMessages();

  const getCount = (catName) => {
    if (catName === 'All') return articles.length;
    if (catName === 'Jobs') return jobs.length;
    if (catName === 'Trending') return articles.filter(a => (a.views || 0) > 1000).length;
    return articles.filter(a => a.category === catName).length;
  };

  const sidebarAds = ads.filter(ad => ad.type === 'Sidebar Ad');

  const categories = [
    { icon: <Flame size={18}/>, name: "Trending" },
    { icon: <Globe size={18}/>, name: "News" },
    { icon: <Briefcase size={18}/>, name: "Business" },
    { icon: <Briefcase size={18}/>, name: "Jobs", path: "/jobs" },
    { icon: <Music size={18}/>, name: "Entertainment" }
  ];

  const handleCategoryClick = (cat) => {
    if (cat.name === 'Jobs' || cat.path === '/jobs') {
      navigate('/jobs');
      showNotification("Opening Job Board...", "success");
    } else {
      onCategoryChange(cat.name);
      if (location.pathname !== '/') {
        navigate('/');
      }
      showNotification(`Filtering by ${cat.name}...`, "success");
    }
  };

  return (
    <div className={`sidebar ${isOpen ? 'active' : ''}`}>
      <div className="sidebar-header mobile-only">
        <h2 className="gradient-text">Menu</h2>
        <button className="close-sidebar" onClick={onClose}>
          <X size={24} />
        </button>
      </div>
      <div className="sidebar-section glass">
        <h3>Quick Links</h3>
        <ul className="category-list">
          <Link to="/" className={`category-item ${location.pathname === '/' && activeCategory === 'All' ? 'active' : ''}`} onClick={() => onCategoryChange('All')}>
            <Flame size={18}/>
            <span>Latest News</span>
          </Link>
          <Link to="/marketplace" className={`category-item ${location.pathname === '/marketplace' ? 'active' : ''}`}>
            <ShoppingBag size={18}/>
            <span>Marketplace</span>
          </Link>
          <Link to="/jobs" className={`category-item ${location.pathname === '/jobs' ? 'active' : ''}`}>
            <Briefcase size={18}/>
            <span>Jobs</span>
          </Link>
          <Link to="/messages" className={`category-item ${location.pathname === '/messages' ? 'active' : ''}`}>
            <MessageSquare size={18}/>
            <span>Messages</span>
            {totalUnread > 0 && (
              <span className="msg-unread-badge">{totalUnread}</span>
            )}
          </Link>
          <Link to="/advertise" className={`category-item ${location.pathname === '/advertise' ? 'active' : ''}`}>
            <DollarSign size={18}/>
            <span>Advertise</span>
          </Link>
        </ul>
        
        <h3 style={{ marginTop: '1.5rem' }}>Categories</h3>
        <ul className="category-list">
          <li 
            className={`category-item ${location.pathname === '/' && activeCategory === 'All' ? 'active' : ''}`}
            onClick={() => handleCategoryClick({ name: 'All' })}
          >
            <Flame size={18}/>
            <span>All Stories</span>
            <span className="category-count">{getCount('All')}</span>
          </li>
          {categories.map((cat, idx) => (
            <li 
              key={idx} 
              className={`category-item ${activeCategory === cat.name ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              {cat.icon}
              <span>{cat.name}</span>
              <span className="category-count">{getCount(cat.name)}</span>
            </li>
          ))}
        </ul>
      </div>

      {sidebarAds.length > 0 ? (
        <AdBanner 
          type="square" 
          title={sidebarAds[0].title}
          sponsor={sidebarAds[0].sponsor}
          image={sidebarAds[0].image}
          desc={sidebarAds[0].desc}
          level={sidebarAds[0].level}
        />
      ) : (
        <AdBanner 
          type="square" 
          title="Premium Smart Watch" 
          sponsor="TechGadgets Co."
          image="https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
          desc="The new smart watch series X is here. Get 20% off today using code MUTHWII!"
          level="Standard"
        />
      )}
    </div>
  );
};

export default Sidebar;
