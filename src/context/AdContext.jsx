import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../services/db';
import { useAuth } from './AuthContext';

const AD_PRICING = {
  'Standard': 500,
  'Boosted': 1500,
  'Featured': 3500
};

const AdContext = createContext();

export const useAds = () => {
  const context = useContext(AdContext);
  if (!context) {
    throw new Error('useAds must be used within an AdProvider');
  }
  return context;
};

export const AdProvider = ({ children }) => {
  const [ads, setAds] = useState([]);
  const { user } = useAuth();

  // Load from DB
  useEffect(() => {
    const data = db.ads.getAll();
    const initialSeed = [
      {
        title: "Elevate Your Brand Today!",
        sponsor: "Muthwii Media Group",
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1200",
        desc: "Advertise with Muthwii Hub and reach millions of readers instantly.",
        type: "Home Banner",
        level: "Featured",
        category: "All",
        status: 'Active',
        user_id: 'admin_1',
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    let updated = false;
    initialSeed.forEach(item => {
      const existing = data.find(ad => ad.title === item.title);
      if (!existing) {
        db.ads.create(item);
        updated = true;
      } else if (existing.image !== item.image) {
        db.ads.update(existing.id, { image: item.image });
        updated = true;
      }
    });

    if (updated) {
      setAds(db.ads.getAll());
    } else {
      setAds(data);
    }
  }, []);

  const addAd = (adData) => {
    const durationDays = parseInt(adData.duration) || 7;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + durationDays);

    const amount = AD_PRICING[adData.level] || 500;

    const newItem = db.ads.create({
      ...adData,
      status: 'Pending',
      user_id: user?.id || 'guest',
      expiryDate: expiryDate.toISOString(),
      amount: amount,
      views: 0,
      clicks: 0
    });

    // Create a payment record
    db.payments.create({
      user_id: user?.id || 'guest',
      amount: amount,
      method: 'M-PESA',
      status: 'PENDING',
      reference: `AD-${newItem.id.slice(0, 8)}`,
      type: 'Ad Campaign',
      target_id: newItem.id
    });
    
    setAds(db.ads.getAll());
    return newItem;
  };

  const removeAd = (id) => {
    db.ads.delete(id);
    setAds(db.ads.getAll());
  };

  const updateAdStatus = (id, status) => {
    db.ads.update(id, { status });
    setAds(db.ads.getAll());
  };

  const getAdsByType = (type) => {
    return ads.filter(ad => ad.type === type);
  };

  return (
    <AdContext.Provider value={{ ads, addAd, removeAd, updateAdStatus, getAdsByType }}>
      {children}
    </AdContext.Provider>
  );
};
