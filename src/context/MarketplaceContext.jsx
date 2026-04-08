import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../services/db';
import { useAuth } from './AuthContext';

const PROMOTION_PRICING = {
  'Boost': 750,
  'Feature': 1500
};

const MarketplaceContext = createContext();

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};

export const MarketplaceProvider = ({ children }) => {
  const [listings, setListings] = useState([]);
  const { user } = useAuth();

  // Load from DB
  useEffect(() => {
    const data = db.listings.getAll();
    const initialSeed = [
      {
        title: "iPhone 17 Pro Max (256GB)",
        description: "Brand new, sealed. International version with local warranty.",
        price: "185,000",
        category: "Products",
        location: "Nairobi, CBD",
        contact: "0711 222 333",
        image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=800",
        seller: "TechHub Kenya",
        verified: true,
        promoted: true,
        user_id: 'admin_1'
      }
    ];

    let updated = false;
    initialSeed.forEach(item => {
      const existing = data.find(l => l.title === item.title);
      if (!existing) {
        db.listings.create(item);
        updated = true;
      } else if (existing.image !== item.image) {
        db.listings.update(existing.id, { image: item.image });
        updated = true;
      }
    });

    if (updated) {
      setListings(db.listings.getAll());
    } else {
      setListings(data);
    }
  }, []);

  const addListing = (listing) => {
    const isPromoted = listing.promoted || false;
    const level = listing.promotionLevel || null;
    const amount = level ? PROMOTION_PRICING[level] : 0;

    const newItem = db.listings.create({
      ...listing,
      user_id: user?.id || 'guest',
      verified: false,
      promoted: isPromoted,
      promotionLevel: level
    });

    if (isPromoted && amount > 0) {
      db.payments.create({
        user_id: user?.id || 'guest',
        amount: amount,
        method: 'M-PESA',
        status: 'PENDING',
        reference: `LISTING-${newItem.id.slice(0, 8)}`,
        type: 'Marketplace Promotion',
        target_id: newItem.id
      });
    }

    setListings(db.listings.getAll());
    return newItem;
  };

  const promoteListing = (id, level) => {
    const amount = PROMOTION_PRICING[level] || 750;
    db.listings.update(id, { promoted: true, promotionLevel: level });
    
    db.payments.create({
      user_id: user?.id || 'guest',
      amount: amount,
      method: 'M-PESA',
      status: 'PENDING',
      reference: `PROMO-${id.slice(0, 8)}`,
      type: 'Marketplace Promotion',
      target_id: id
    });

    setListings(db.listings.getAll());
  };

  const removeListing = (id) => {
    db.listings.delete(id);
    setListings(db.listings.getAll());
  };

  return (
    <MarketplaceContext.Provider value={{ listings, addListing, removeListing, promoteListing }}>
      {children}
    </MarketplaceContext.Provider>
  );
};
