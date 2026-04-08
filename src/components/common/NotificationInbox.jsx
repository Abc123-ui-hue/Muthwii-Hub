import React from 'react';
import { Bell, Check, Trash2, Clock, CreditCard, Megaphone, Info, Briefcase } from 'lucide-react';
import { useNotifications } from './NotificationProvider';
import './NotificationInbox.css';

const NotificationInbox = ({ isOpen, onClose }) => {
  const { history, markAsRead, markAllAsRead, clearHistory } = useNotifications();

  if (!isOpen) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'payment': return <CreditCard size={18} className="text-blue" />;
      case 'ad': return <Megaphone size={18} className="text-purple" />;
      case 'job': return <Briefcase size={18} className="text-orange" />;
      case 'system': return <Info size={18} className="text-gray" />;
      default: return <Bell size={18} className="text-secondary" />;
    }
  };

  const formatTimestamp = (ts) => {
    const date = new Date(ts);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000 / 60);

    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff/60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="notification-inbox-overlay" onClick={onClose}>
      <div className="notification-inbox glass" onClick={e => e.stopPropagation()}>
        <div className="inbox-header">
          <h3>Notifications</h3>
          <div className="inbox-actions">
            <button onClick={markAllAsRead} title="Mark all as read"><Check size={18} /></button>
            <button onClick={clearHistory} title="Clear all history"><Trash2 size={18} /></button>
          </div>
        </div>

        <div className="inbox-content">
          {history.length === 0 ? (
            <div className="empty-inbox">
              <Bell size={42} className="faint-icon" />
              <p>Your inbox is empty</p>
              <span>Alerts about your posts and payments will appear here.</span>
            </div>
          ) : (
            history.map(notif => (
              <div 
                key={notif.id} 
                className={`inbox-item ${notif.read ? 'read' : 'unread'}`}
                onClick={() => markAsRead(notif.id)}
              >
                <div className="inbox-item-icon">
                  {getIcon(notif.type)}
                  {!notif.read && <div className="unread-dot"></div>}
                </div>
                <div className="inbox-item-body">
                  <div className="inbox-item-header">
                    <h4>{notif.title}</h4>
                    <span className="timestamp"><Clock size={12} /> {formatTimestamp(notif.timestamp)}</span>
                  </div>
                  <p>{notif.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationInbox;
