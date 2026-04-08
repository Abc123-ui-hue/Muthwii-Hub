import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Clock, Share2, MessageSquare, ChevronLeft, User, Calendar, ThumbsUp, Trash2, Edit } from 'lucide-react';
import { useNotifications } from '../components/common/NotificationProvider';
import { useNews } from '../context/NewsContext';
import './ArticleDetail.css';

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification, addPersistentNotification } = useNotifications();
  const { articles, incrementViews, toggleLike, addComment, deleteArticle } = useNews();
  const [commentText, setCommentText] = useState('');

  const article = articles.find(a => a.id === id);

  useEffect(() => {
    if (article) {
      incrementViews(id);
    }
  }, [id]);

  if (!article) {
    return (
      <div className="article-detail glass" style={{ padding: '4rem', textAlign: 'center' }}>
        <h2>Article not found</h2>
        <Link to="/" className="back-link">Return to Feed</Link>
      </div>
    );
  }

  const handleLike = () => {
    toggleLike(id);
    showNotification("You liked this article!", "success");
    
    // Simulate someone else liking it too
    setTimeout(() => {
      addPersistentNotification({
        title: 'New Like',
        message: `Someone else just liked "${article.title}"!`,
        type: 'social'
      });
    }, 3000);
  };

  const handleComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(id, commentText);
    const text = commentText;
    setCommentText('');
    showNotification("Comment added!", "success");

    // Simulate a reply or another comment
    setTimeout(() => {
      addPersistentNotification({
        title: 'New Comment',
        message: `A new comment was posted on "${article.title}".`,
        type: 'social' // social category for comments too
      });
    }, 6000);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this article?")) {
      deleteArticle(id);
      showNotification("Article deleted successfully", "success");
      navigate('/');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showNotification("Link copied to clipboard!", "success");
  };

  return (
    <div className="article-detail">
      <div className="article-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <Link to="/" className="back-link">
          <ChevronLeft size={20} /> Back to Feed
        </Link>
        <div className="admin-actions" style={{ display: 'flex', gap: '1rem' }}>
          <button className="icon-btn edit-btn" onClick={() => navigate('/create', { state: { article } })}>
            <Edit size={18} /> Edit
          </button>
          <button className="icon-btn delete-btn" onClick={handleDelete} style={{ color: '#ef4444' }}>
            <Trash2 size={18} /> Delete
          </button>
        </div>
      </div>

      <div className="article-header">
        <span className="article-category">{article.category}</span>
        <h1>{article.title}</h1>
        <div className="article-meta">
          <div className="meta-item">
            <User size={16} /> <span>{article.author}</span>
          </div>
          <div className="meta-item">
            <Calendar size={16} /> <span>{article.date}</span>
          </div>
          <div className="meta-item">
            <Clock size={16} /> <span>{article.views?.toLocaleString()} views</span>
          </div>
        </div>
      </div>

      <div className="article-hero-image glass">
        <img src={article.image} alt={article.title} />
      </div>

      <div className="article-body">
        {article.content.split('\n\n').map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      <div className="article-interaction glass">
        <div className="interaction-row">
          <button className="interaction-btn" onClick={handleLike}>
            <ThumbsUp size={20} /> {article.likes || 0} Likes
          </button>
          <button className="interaction-btn" onClick={handleShare}>
            <Share2 size={20} /> Share
          </button>
        </div>

        <div className="comment-section">
          <h3>Comments ({article.comments?.length || 0})</h3>
          <form onSubmit={handleComment} className="comment-form">
            <textarea 
              placeholder="What do you think?" 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              required
            ></textarea>
            <button type="submit" className="comment-submit">Post Comment</button>
          </form>

          <div className="comments-list">
            {article.comments?.map(comment => (
              <div key={comment.id} className="comment-item">
                <div className="comment-meta">
                  <strong>{comment.user}</strong> • <span>{comment.date}</span>
                </div>
                <p>{comment.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetail;
