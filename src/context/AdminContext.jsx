import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { db } from '../services/db';

const AdminContext = createContext();

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within a AdminProvider');
  }
  return context;
};

export const AdminProvider = ({ children }) => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    dailyTraffic: 4250,
    activeAds: 0,
    pendingAds: 0,
    totalUsers: 0,
    revenueByType: {
      'Ad Campaign': 0,
      'Marketplace Promotion': 0,
      'Sponsored Content': 0
    }
  });

  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);

  // Sync state with DB
  const refreshData = async () => {
    let backendPayments = [];
    try {
      const response = await axios.get('http://localhost:5000/api/admin/payments');
      backendPayments = response.data;
      setPayments(backendPayments);
    } catch (err) {
      console.error("Failed to fetch backend payments, falling back to local DB for display", err);
      backendPayments = db.payments.getAll();
      setPayments(backendPayments);
    }

    const revenue = backendPayments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    
    const ads = db.ads.getAll();
    const active = ads.filter(a => a.status === 'Active').length;
    const pending = ads.filter(a => a.status === 'Pending').length;

    const allUsers = db.users.getAll();
    const allCats = db.categories.getAll();

    const revenueByType = backendPayments.reduce((acc, p) => {
      const type = p.transactionType || p.type || 'Other';
      acc[type] = (acc[type] || 0) + (parseFloat(p.amount) || 0);
      return acc;
    }, {
      'Ad Campaign': 0,
      'Marketplace Promotion': 0,
      'Sponsored Content': 0
    });

    setStats({
      totalRevenue: revenue,
      dailyTraffic: 4250,
      activeAds: active,
      pendingAds: pending,
      totalUsers: allUsers.length,
      revenueByType
    });

    setUsers(allUsers);
    setCategories(allCats);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const approveAd = (adId) => {
    db.ads.update(adId, { status: 'Active' });
    refreshData();
  };

  const rejectAd = (adId) => {
    db.ads.update(adId, { status: 'Rejected' });
    refreshData();
  };

  const banUser = (userId) => {
    db.users.update(userId, { status: 'Banned' });
    refreshData();
  };

  const deleteListing = (id) => {
    db.listings.delete(id);
    refreshData();
  };

  const deleteCategory = (cat) => {
    const current = db.categories.getAll();
    const updated = current.filter(c => c !== cat);
    localStorage.setItem('muthwii_db_categories', JSON.stringify(updated));
    setCategories(updated);
  };

  const addCategory = (cat) => {
    const current = db.categories.getAll();
    if (!current.includes(cat)) {
      const updated = [...current, cat];
      localStorage.setItem('muthwii_db_categories', JSON.stringify(updated));
      setCategories(updated);
    }
  };

  const verifyPayment = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/payments/${id}/verify`);
      refreshData();
    } catch (error) {
      console.error("Failed to verify payment", error);
      // Fallback for local mock db if backend isn't ready
      const local = db.payments.getById(id);
      if (local) {
        db.payments.update(id, { status: 'VERIFIED' });
        refreshData();
      }
    }
  };

  return (
    <AdminContext.Provider value={{ 
      stats, 
      categories, 
      users, 
      approveAd, 
      rejectAd, 
      banUser, 
      addCategory, 
      deleteCategory,
      deleteListing,
      refreshData,
      payments,
      verifyPayment
    }}>
      {children}
    </AdminContext.Provider>
  );
};
