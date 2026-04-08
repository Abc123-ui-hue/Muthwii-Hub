import React, { useState, useEffect } from 'react';
import { Clock, Share2, MessageSquare, Flame, ShieldAlert, ChevronRight, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../common/NotificationProvider';
import { useNews } from '../../context/NewsContext';
import { useAds } from '../../context/AdContext';
import './TrendingFeed.css';
import AdBanner from '../ads/AdBanner';

const TrendingFeed = ({ category = 'All', onResetFilter }) => {
  const { showNotification } = useNotifications();
  const { articles } = useNews();
  const { ads } = useAds();
  const [filter, setFilter] = useState('Latest');
  const [heroIndex, setHeroIndex] = useState(0);

  // Scroll to top on category change
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [category, filter]);

  // Filter ads by placement and category
  const featuredAds = ads.filter(ad => ad.level === 'Featured' && (ad.category === 'All' || ad.category === category));
  const genericAds = ads.filter(ad => ad.type === 'Home Banner' && ad.level !== 'Featured' && (ad.category === 'All' || ad.category === category));
  const sponsoredPosts = ads.filter(ad => ad.type === 'Sponsored Post' && (ad.category === 'All' || ad.category === category));

  let displayItems = [
    ...articles.map(a => ({ ...a, itemType: 'article' })),
    ...sponsoredPosts.map(p => ({ ...p, itemType: 'sponsored', date: p.expiryDate }))
  ];

  // Category Filtering
  if (category !== 'All' && category !== 'Trending') {
    displayItems = displayItems.filter(item => item.category === category);
  }

  // Sorting
  if (category === 'Trending' || filter === 'Popular') {
    displayItems.sort((a, b) => {
      const scoreA = (a.views || 0) + (a.likes || 0) + (a.itemType === 'sponsored' ? 1000 : 0);
      const scoreB = (b.views || 0) + (b.likes || 0) + (b.itemType === 'sponsored' ? 1000 : 0);
      return scoreB - scoreA;
    });
  } else {
    displayItems.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  // Extract Top 3 stories for the Hero Banner
  const topStories = [...articles]
    .sort((a, b) => (b.views || 0) + (b.likes || 0) - ((a.views || 0) + (a.likes || 0)))
    .slice(0, 3);

  // Auto-rotate Top Stories
  useEffect(() => {
    if (topStories.length === 0) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % topStories.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [topStories.length]);

  return (
    <div className="trending-feed">
      
      {/* PREMIUM HERO SECTION */}
      {topStories.length > 0 && category === 'All' && filter === 'Latest' && (
        <div className="hero-carousel glass">
          {topStories.map((story, i) => (
            <div key={story.id} className={`hero-slide ${i === heroIndex ? 'active' : ''}`}>
              <div className="hero-slide-bg">
                <img src={story.image} alt={story.title} />
                <div className="hero-gradient-overlay"></div>
              </div>
              <div className="hero-slide-content">
                <span className="hero-badge"><Flame size={14} style={{ marginRight: '6px' }} /> Editor's Pick</span>
                <Link to={`/post/${story.id}`}>
                  <h1 className="hero-title">{story.title}</h1>
                </Link>
                <p className="hero-excerpt">Dive into the latest insights impacting the digital landscape today. Written by {story.author}.</p>
                <div className="hero-meta">
                  <span className="time"><Clock size={16} style={{ marginRight: '6px' }} /> {story.date}</span>
                  <span className="dot">•</span>
                  <span className="views">{(story.views || 0).toLocaleString()} views</span>
                </div>
              </div>
            </div>
          ))}
          
          <div className="hero-controls">
            <button className="hero-btn" onClick={() => setHeroIndex(prev => prev === 0 ? topStories.length - 1 : prev - 1)}>
              <ChevronLeft size={24} />
            </button>
            <div className="hero-indicators">
              {topStories.map((_, i) => (
                <div key={i} className={`indicator ${i === heroIndex ? 'active' : ''}`} onClick={() => setHeroIndex(i)}></div>
              ))}
            </div>
            <button className="hero-btn" onClick={() => setHeroIndex(prev => (prev + 1) % topStories.length)}>
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      )}

      <div className="feed-header">
        <h2 className="gradient-text">
          {category === 'Trending' ? (
            <><Flame size={24} style={{ verticalAlign: 'middle', marginRight: '8px' }} /> Trending Now</>
          ) : category === 'All' ? 'Latest Stories' : `${category} News`}
        </h2>
        <div className="feed-filters">
          <button 
            className={`filter-btn ${filter === 'Latest' ? 'active' : ''}`}
            onClick={() => setFilter('Latest')}
          >
            Latest
          </button>
          <button 
            className={`filter-btn ${filter === 'Popular' ? 'active' : ''}`}
            onClick={() => setFilter('Popular')}
          >
            Popular
          </button>
        </div>
      </div>
      
      {featuredAds.slice(0, 1).map(ad => (
        <AdBanner 
          key={ad.id}
          type="horizontal"
          title={ad.title}
          sponsor={ad.sponsor}
          image={ad.image}
          desc={ad.desc}
          level={ad.level}
        />
      ))}

      <div className="news-grid">
        {displayItems.length > 0 ? (
          displayItems.map((item, index) => (
            <React.Fragment key={item.id}>
              {/* Inject an ad every 6 items */}
              {index > 0 && index % 6 === 0 && genericAds[Math.floor(index/6) % genericAds.length] && (
                <div style={{ gridColumn: '1 / -1', margin: '1rem 0' }}>
                  <AdBanner 
                    {...genericAds[Math.floor(index/6) % genericAds.length]} 
                    type="horizontal" 
                  />
                </div>
              )}

              {item.itemType === 'article' ? (
                <Link to={`/post/${item.id}`} className="news-card glass">
                  <div className="news-image-wrapper">
                    <img src={item.image} alt={item.title} className="news-image" />
                    <span className="news-category">{item.category}</span>
                  </div>
                  <div className="news-content">
                    <h3 className="news-title">{item.title}</h3>
                    <div className="news-meta">
                      <span className="author">By {item.author}</span>
                      <span className="dot">•</span>
                      <span className="time"><Clock size={14} /> {item.date}</span>
                      <span className="dot">•</span>
                      <span className="views">{(item.views || 0).toLocaleString()} views</span>
                    </div>
                    <div className="news-actions">
                      <button 
                        className="action-icon" 
                        onClick={(e) => { e.preventDefault(); showNotification("Viewing comments...", "info"); }}
                      >
                        <MessageSquare size={16}/> {item.comments?.length || 0}
                      </button>
                      <button 
                        className="action-icon" 
                        onClick={(e) => { e.preventDefault(); showNotification("Share link copied!", "success"); }}
                      >
                        <Share2 size={16}/>
                      </button>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="news-card glass sponsored">
                  <div className="news-image-wrapper">
                    <img src={item.image} alt={item.title} className="news-image" />
                    <span className="news-category" style={{ background: 'var(--accent-blue)', color: 'black' }}>
                      <ShieldAlert size={12} style={{ marginRight: '4px' }} /> Sponsored
                    </span>
                  </div>
                  <div className="news-content">
                    <h3 className="news-title">{item.title}</h3>
                    <div className="news-meta">
                      <span className="author" style={{ color: 'var(--accent-blue)' }}>{item.sponsor}</span>
                      <span className="dot">•</span>
                      <span className="time">Featured Global Partner</span>
                    </div>
                    <p className="sponsored-desc" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.5rem 0 1rem' }}>
                      {item.desc}
                    </p>
                    <div className="news-actions">
                      <button 
                        className="action-btn-sponsored" 
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', padding: '0.5rem 1rem', borderRadius: '8px', color: 'white', width: '100%', cursor: 'pointer' }}
                        onClick={() => showNotification(`Visiting ${item.sponsor} website...`, "success")}
                      >
                        Learn More
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </React.Fragment>
          ))
        ) : (
          <div className="no-results glass-glow" style={{ padding: '4rem 2rem', textAlign: 'center', gridColumn: '1 / -1', borderRadius: '24px' }}>
            <Flame size={48} className="sparkle" style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Silence in the {category} Feed</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>We haven't found any articles matching this filter yet.</p>
            <button 
              className="action-btn-sponsored"
              style={{ background: 'var(--accent-blue)', color: 'black', padding: '0.8rem 2rem', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}
              onClick={onResetFilter}
            >
              Discover Trending Stories
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrendingFeed;
