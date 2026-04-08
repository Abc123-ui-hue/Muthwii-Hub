import React, { useState, useRef, useEffect } from 'react';
import { Bell, CreditCard, Megaphone, ThumbsUp, MessageSquare, Trash2, CheckSquare } from 'lucide-react';
import { useNotifications } from './NotificationProvider';
import './Notifications.css';

const NotificationBell = () => {
  const { history, markAsRead, markAllAsRead, clearHistory } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = history.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'payment': return <CreditCard size={18} className="notif-icon payment" />;
      case 'ad': return <Megaphone size={18} className="notif-icon ad" />;
      case 'job': return <Briefcase size={18} className="notif-icon job" />;
      case 'social': return <ThumbsUp size={18} className="notif-icon social" />;
      case 'message': return <MessageSquare size={18} className="notif-icon message" />;
      default: return <Bell size={18} className="notif-icon system" />;
    }
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // seconds

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="notif-bell-container" ref={dropdownRef}>
      <button 
        className={`action-btn notif-trigger ${isOpen ? 'active' : ''}`} 
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={20} />
        {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
      </button>

      {isOpen && (
        <div className="notif-dropdown glass animate-scale-in">
          <div className="notif-header">
            <h3>Notifications</h3>
            <div className="notif-header-actions">
              <button onClick={markAllAsRead} title="Mark all as read">
                <CheckSquare size={16} />
              </button>
              <button onClick={clearHistory} title="Clear all">
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="notif-list">
            {history.length === 0 ? (
              <div className="notif-empty">
                <Bell size={48} className="empty-icon" />
                <p>No notifications yet</p>
              </div>
            ) : (
              history.map(n => (
                <div 
                  key={n.id} 
                  className={`notif-item ${n.read ? 'read' : 'unread'}`}
                  onClick={() => markAsRead(n.id)}
                >
                  <div className="notif-item-icon">
                    {getIcon(n.type)}
                  </div>
                  <div className="notif-item-content">
                    <div className="notif-item-title">{n.title}</div>
                    <div className="notif-item-message">{n.message}</div>
                    <div className="notif-item-time">{formatTime(n.timestamp)}</div>
                  </div>
                  {!n.read && <div className="unread-dot"></div>}
                </div>
              ))
            )}
          </div>

          <div className="notif-footer">
            <button>View All Activity</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
