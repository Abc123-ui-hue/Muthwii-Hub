import React, { useState, useEffect } from 'react';
import { Send, Image as ImageIcon, Tag, Layout, ChevronLeft } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useNotifications } from '../components/common/NotificationProvider';
import { useNews } from '../context/NewsContext';
import { useAuth } from '../context/AuthContext';
import './CreatePost.css';

const CreatePost = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showNotification } = useNotifications();
  const { addArticle, updateArticle, articles } = useNews();
  const { user } = useAuth();
  
  const editArticle = location.state?.article;
  const isEdit = !!editArticle;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'News',
    content: '',
    image: '',
    author: user?.username || 'Guest User'
  });

  useEffect(() => {
    if (isEdit) {
      setFormData({
        title: editArticle.title,
        category: editArticle.category,
        content: editArticle.content,
        image: editArticle.image,
        author: editArticle.author
      });
    }
  }, [isEdit, editArticle]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    if (isEdit) {
      updateArticle(editArticle.id, formData);
      showNotification("Article updated successfully!", "success");
    } else {
      addArticle({
        ...formData,
        author: user?.username || 'Guest User', // Force sync with current user on publish
        date: new Date().toISOString()
      });
      showNotification("Article published successfully!", "success");
    }
    
    setTimeout(() => navigate('/'), 1000);
  };

  return (
    <div className="create-post-page glass">
      <Link to="/" className="back-link" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
        <ChevronLeft size={18} /> Back to Feed
      </Link>
      
      <div className="form-header">
        <h2 className="gradient-text">{isEdit ? 'Edit Article' : 'Publish News'}</h2>
        <p>{isEdit ? 'Update your story on Muthwii Hub.' : 'Share what\'s happening in the world with Muthwii Hub readers.'}</p>
      </div>

      <form onSubmit={handleSubmit} className="post-form">
        <div className="form-group">
          <label><Tag size={16} /> Title</label>
          <input 
            type="text" 
            placeholder="Enter a catchy headline..." 
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group flex-1">
            <label><Layout size={16} /> Category</label>
            <select 
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              <option>News</option>
              <option>Business</option>
              <option>Jobs</option>
              <option>Entertainment</option>
            </select>
          </div>
          <div className="form-group flex-1">
            <label><ImageIcon size={16} /> Image URL</label>
            <input 
              type="text" 
              placeholder="https://images.unsplash.com/..." 
              value={formData.image}
              onChange={(e) => setFormData({...formData, image: e.target.value})}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Content</label>
          <textarea 
            rows="10" 
            placeholder="Write your article content here..." 
            value={formData.content}
            onChange={(e) => setFormData({...formData, content: e.target.value})}
            required
          ></textarea>
        </div>

        <button type="submit" className={`publish-btn ${isSubmitting ? 'loading' : ''}`} disabled={isSubmitting}>
          {isSubmitting ? 'Publishing...' : <><Send size={18} /> {isEdit ? 'Update Story' : 'Publish Story'}</>}
        </button>
      </form>
    </div>
  );
};

export default CreatePost;
