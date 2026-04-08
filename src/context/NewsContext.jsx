import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../services/db';
import { useNotifications } from '../components/common/NotificationProvider';

const SPONSORSHIP_PRICING = 5000; // Flat fee for sponsored story

const NewsContext = createContext();

export const useNews = () => {
  const context = useContext(NewsContext);
  if (!context) {
    throw new Error('useNews must be used within a NewsProvider');
  }
  return context;
};

export const NewsProvider = ({ children }) => {
  const [articles, setArticles] = useState([]);

  // Load from DB
  useEffect(() => {
    const data = db.posts.getAll();
    const categories = data.map(app => app.category);
    
    // Ensure we have at least one article for key categories
    const essentialSeed = [
      {
        title: "CBK Reports 15% Growth in Mobile Money Transactions for Q1 2026",
        category: "Business",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200",
        author: "Jane Doe",
        content: "The Central Bank of Kenya has released its latest quarterly report, showing a significant surge in digital payments.",
        views: 3200,
        likes: 210,
        comments: [],
        date: "2026-03-25T08:00:00Z"
      },
      {
        title: "Muthwii Hub Music Awards: Nominations for 2026 Revealed",
        category: "Entertainment",
        image: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1200",
        author: "Alex P.",
        content: "The local entertainment scene is buzzing as the formal nominations for the inaugural Muthwii Hub Music Awards were announced today.",
        views: 5600,
        likes: 890,
        comments: [],
        date: "2026-03-25T14:30:00Z"
      },
      {
        title: "Global Tech Summit 2026: AI Ethics Takes Center Stage",
        category: "Trending",
        image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=1200",
        author: "Tech Insider",
        content: "Experts from around the globe gathered to discuss the future of AI and its impact on society.",
        views: 12500,
        likes: 2400,
        comments: [],
        date: "2026-03-25T16:00:00Z"
      }
    ];

    let updated = false;
    essentialSeed.forEach(item => {
      const existing = data.find(art => art.title === item.title);
      if (!existing) {
        db.posts.create(item);
        updated = true;
      } else if (existing.image !== item.image) {
        db.posts.update(existing.id, { image: item.image });
        updated = true;
      }
    });

    // Handle legacy "News" category missing
    if (!categories.includes("News") && !data.some(a => a.category === "News")) {
      // Seed initial News if empty
      db.posts.create({
        title: "Silicon Savannah: Konza Technopolis Hits 80% Completion Milestone",
        category: "News",
        image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        author: "Meshack Muthwii",
        content: "The dream of \"Silicon Savannah\" is becoming a reality.",
        views: 1540,
        likes: 124,
        comments: [],
        date: "2026-03-24T10:00:00Z"
      });
      updated = true;
    }

    if (updated) {
      setArticles(db.posts.getAll());
    } else {
      setArticles(data);
    }
  }, []);

  const { addPersistentNotification } = useNotifications();

  const addArticle = (article) => {
    const isSponsored = article.isSponsored || false;
    
    const newItem = db.posts.create({
      ...article,
      isSponsored: isSponsored,
      views: 0,
      likes: 0,
      comments: []
    });

    if (isSponsored) {
      db.payments.create({
        user_id: article.user_id || 'guest',
        amount: SPONSORSHIP_PRICING,
        method: 'M-PESA',
        status: 'PENDING',
        reference: `STORY-${newItem.id.slice(0, 8)}`,
        type: 'Sponsored Content',
        target_id: newItem.id
      });
      
      addPersistentNotification({
        title: 'Draft Saved',
        message: `Your sponsored story "${article.title}" is draft. Please fulfill payment to publish.`,
        type: 'ad'
      });
    }

    setArticles(db.posts.getAll());
    return newItem;
  };

  const sponsorArticle = (id) => {
    const art = db.posts.getById(id);
    db.posts.update(id, { isSponsored: true });
    
    db.payments.create({
      user_id: 'guest', // Should be current user
      amount: SPONSORSHIP_PRICING,
      method: 'M-PESA',
      status: 'PENDING',
      reference: `STORY-${id.slice(0, 8)}`,
      type: 'Sponsored Content',
      target_id: id
    });

    addPersistentNotification({
      title: 'Story Sponsored',
      message: `Your request to sponsor "${art?.title}" is pending payment.`,
      type: 'ad'
    });

    setArticles(db.posts.getAll());
  };

  const updateArticle = (id, updatedFields) => {
    db.posts.update(id, updatedFields);
    setArticles(db.posts.getAll());
  };

  const deleteArticle = (id) => {
    db.posts.delete(id);
    setArticles(db.posts.getAll());
  };

  const incrementViews = (id) => {
    const art = db.posts.getById(id);
    if (art) {
      db.posts.update(id, { views: (art.views || 0) + 1 });
      setArticles(db.posts.getAll());
    }
  };

  const toggleLike = (id) => {
    const art = db.posts.getById(id);
    if (art) {
      db.posts.update(id, { likes: (art.likes || 0) + 1 });
      setArticles(db.posts.getAll());
    }
  };

  const addComment = (id, comment) => {
    const art = db.posts.getById(id);
    if (art) {
      const newComment = {
        id: Date.now(),
        user: "Guest User",
        text: comment,
        date: "Just now"
      };
      db.posts.update(id, { comments: [newComment, ...(art.comments || [])] });
      setArticles(db.posts.getAll());
    }
  };

  return (
    <NewsContext.Provider value={{ 
      articles, 
      addArticle, 
      updateArticle, 
      deleteArticle, 
      incrementViews, 
      toggleLike, 
      addComment,
      sponsorArticle 
    }}>
      {children}
    </NewsContext.Provider>
  );
};
