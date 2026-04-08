import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Flame, Briefcase, ShoppingBag, MapPin, DollarSign, Clock, ArrowRight } from 'lucide-react';
import db from '../services/db';
import './SearchResults.css';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [activeTab, setActiveTab] = useState('All');
  const [results, setResults] = useState({
    news: [],
    jobs: [],
    market: []
  });
  const [isSearching, setIsSearching] = useState(true);

  useEffect(() => {
    setIsSearching(true);
    // Simulate slight network delay for premium feel
    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      
      const newsMatches = db.posts.query(post => 
        post.status === 'ACTIVE' && 
        (post.title.toLowerCase().includes(q) || post.content?.toLowerCase().includes(q))
      );

      const jobMatches = db.jobs.query(job => 
        job.status === 'ACTIVE' && 
        (job.title.toLowerCase().includes(q) || job.company.toLowerCase().includes(q) || job.description?.toLowerCase().includes(q))
      );

      const marketMatches = db.listings.query(listing => 
        listing.status === 'ACTIVE' && 
        (listing.title.toLowerCase().includes(q) || listing.description?.toLowerCase().includes(q) || listing.location?.toLowerCase().includes(q))
      );

      setResults({
        news: newsMatches,
        jobs: jobMatches,
        market: marketMatches
      });
      
      setIsSearching(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const totalResults = results.news.length + results.jobs.length + results.market.length;

  const renderNewsCard = (post) => (
    <Link to={`/post/${post.id}`} key={post.id} className="search-result-card glass">
      <div className="result-icon-wrapper news">
        <Flame size={20} />
      </div>
      <div className="result-content">
        <span className="result-category">News • {post.category}</span>
        <h4>{post.title}</h4>
        <p>{post.content?.substring(0, 100)}...</p>
      </div>
      <ArrowRight size={18} className="result-arrow" />
    </Link>
  );

  const renderJobCard = (job) => (
    <Link to={`/job/${job.id}`} key={job.id} className="search-result-card glass">
      <div className="result-icon-wrapper jobs">
        <Briefcase size={20} />
      </div>
      <div className="result-content">
        <span className="result-category">Job • {job.company}</span>
        <h4>{job.title}</h4>
        <div className="result-meta">
          <span><MapPin size={12} /> {job.location}</span>
          <span><DollarSign size={12} /> {job.salary}</span>
        </div>
      </div>
      <ArrowRight size={18} className="result-arrow" />
    </Link>
  );

  const renderMarketCard = (listing) => (
    <Link to={`/marketplace`} key={listing.id} className="search-result-card glass">
      <div className="result-icon-wrapper market">
        <ShoppingBag size={20} />
      </div>
      <div className="result-content">
        <span className="result-category">Marketplace • {listing.category}</span>
        <h4>{listing.title}</h4>
        <div className="result-meta">
          <span><DollarSign size={12} /> {listing.price}</span>
          <span><MapPin size={12} /> {listing.location}</span>
        </div>
      </div>
      <ArrowRight size={18} className="result-arrow" />
    </Link>
  );

  if (isSearching) {
    return (
      <div className="search-results-page animate-fade-in">
        <div className="search-header glass">
          <h1 className="gradient-text">Searching</h1>
          <p>Scanning global network for "{query}"...</p>
        </div>
        <div className="search-loading">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="search-results-page animate-fade-in">
      <div className="search-header glass">
        <h1 className="gradient-text">Search Results</h1>
        <p>Found <strong>{totalResults}</strong> matches for "{query}"</p>
      </div>

      <div className="search-tabs">
        <button className={`search-tab ${activeTab === 'All' ? 'active' : ''}`} onClick={() => setActiveTab('All')}>
          All Results ({totalResults})
        </button>
        <button className={`search-tab ${activeTab === 'News' ? 'active' : ''}`} onClick={() => setActiveTab('News')}>
          News ({results.news.length})
        </button>
        <button className={`search-tab ${activeTab === 'Jobs' ? 'active' : ''}`} onClick={() => setActiveTab('Jobs')}>
          Jobs ({results.jobs.length})
        </button>
        <button className={`search-tab ${activeTab === 'Market' ? 'active' : ''}`} onClick={() => setActiveTab('Market')}>
          Marketplace ({results.market.length})
        </button>
      </div>

      <div className="search-results-container">
        {totalResults === 0 ? (
          <div className="search-empty-state glass">
            <Search size={48} className="empty-icon" />
            <h3>No matches found</h3>
            <p>We couldn't find anything matching "{query}". Try adjusting your keywords or browse the categories.</p>
            <Link to="/" className="primary-btn">Back to Timeline</Link>
          </div>
        ) : (
          <div className="results-grid">
            {(activeTab === 'All' || activeTab === 'News') && results.news.map(renderNewsCard)}
            {(activeTab === 'All' || activeTab === 'Jobs') && results.jobs.map(renderJobCard)}
            {(activeTab === 'All' || activeTab === 'Market') && results.market.map(renderMarketCard)}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
