import { Search, Menu, User, PlusSquare, ShieldAlert, Zap as Power } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useNotifications } from '../common/NotificationProvider';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../common/NotificationBell';
import './Navbar.css';
import logo from '../../assets/logo.png';

const Navbar = ({ onMenuClick }) => {
  const { showNotification } = useNotifications();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <nav className="navbar glass">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <img src={logo} alt="Muthwii Hub Logo" className="logo-img" />
          <span className="logo-text gradient-text">Muthwii Hub</span>
        </Link>
        
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search trending news, jobs, places..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        <div className="navbar-actions">
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="action-btn admin-link" title="Admin Dashboard">
              <ShieldAlert size={20} />
            </Link>
          )}
          <Link to="/create" className="action-btn" title="Publish News">
            <PlusSquare size={20} />
          </Link>
          <NotificationBell />
          
          {user ? (
            <div className="user-profile-nav">
              <Link to="/profile" className="user-info-pill">
                <User size={18} />
                <span>{user.username}</span>
              </Link>
              <button className="logout-btn" onClick={() => { logout(); showNotification("Logged out successfully"); }} title="Logout">
                <Power size={18} />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="user-btn">
              <User size={20} />
              <span>Sign In</span>
            </Link>
          )}

          <button className="menu-btn mobile-only" onClick={onMenuClick}>
            <Menu size={24} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
