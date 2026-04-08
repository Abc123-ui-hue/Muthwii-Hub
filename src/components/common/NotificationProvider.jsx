import React, { useState, createContext, useContext, useEffect } from 'react';
import { X, CheckCircle, Info, AlertTriangle, Bell, CreditCard, Megaphone, ThumbsUp } from 'lucide-react';
import './Notifications.css';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [history, setHistory] = useState([]);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('muthwii_notification_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  // Sync history to localStorage
  useEffect(() => {
    localStorage.setItem('muthwii_notification_history', JSON.stringify(history));
  }, [history]);

  const showNotification = (message, type = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const addPersistentNotification = (details) => {
    const newNotif = {
      id: Date.now(),
      title: details.title || 'Notification',
      message: details.message,
      type: details.type || 'info', // payment, ad, social, system
      timestamp: new Date().toISOString(),
      read: false
    };
    setHistory(prev => [newNotif, ...prev]);
    showNotification(`${newNotif.title}: ${newNotif.message}`, 'info');
  };

  const markAsRead = (id) => {
    setHistory(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setHistory(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <NotificationContext.Provider value={{ 
      showNotification, 
      addPersistentNotification, 
      history, 
      markAsRead, 
      markAllAsRead,
      clearHistory 
    }}>
      {children}
      <div className="notification-container">
        {toasts.map(t => (
          <div key={t.id} className={`notification glass ${t.type}`}>
            <div className="notification-icon">
              {t.type === 'success' && <CheckCircle size={18} />}
              {t.type === 'info' && <Info size={18} />}
              {t.type === 'warning' && <AlertTriangle size={18} />}
            </div>
            <p className="notification-message">{t.message}</p>
            <button className="notification-close" onClick={() => setToasts(prev => prev.filter(n => n.id !== t.id))}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
