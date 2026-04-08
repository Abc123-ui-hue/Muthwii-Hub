import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import TrendingFeed from './components/news/TrendingFeed';
import Sidebar from './components/layout/Sidebar';
import CreatePost from './pages/CreatePost';
import Advertise from './pages/Advertise';
import ArticleDetail from './pages/ArticleDetail';
import Marketplace from './pages/Marketplace';
import JobBoard from './pages/JobBoard';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import AdminRoute from './components/routing/AdminRoute';
import { useAuth } from './context/AuthContext';
import PostJob from './pages/PostJob';
import JobDetail from './pages/JobDetail';
import SearchResults from './pages/SearchResults';
import ListingDetail from './pages/ListingDetail';
import Messages from './pages/Messages';
import MpesaModal from './components/common/MpesaModal';
import './index.css';

function App() {
  const [activeCategory, setActiveCategory] = React.useState('All');
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const { user, loading } = useAuth();

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  // If not logged in and not on auth page, we can either redirect or show Auth as home
  // Here we make Auth the "Landing Page" for guests
  const showLanding = !user && location.pathname === '/';

  return (
    <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <MpesaModal />
      
      {!isAdminRoute && user && (
        <Navbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
      )}
      <main className={isAdminRoute ? "admin-root-content" : (user ? "main-content" : "landing-content")}>
        <div className={isAdminRoute ? "admin-area" : (user ? "content-area" : "full-area")} style={{ width: '100%' }}>
          <Routes>
            <Route 
              path="/" 
              element={
                user ? (
                  <TrendingFeed category={activeCategory} onResetFilter={() => setActiveCategory('All')} />
                ) : (
                  <Auth />
                )
              } 
            />
            <Route path="/create" element={<CreatePost />} />
            <Route path="/advertise" element={<Advertise />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/jobs" element={<JobBoard />} />
            <Route path="/jobs/post" element={<PostJob />} />
            <Route path="/job/:id" element={<JobDetail />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/profile" element={<Profile />} />
            <Route 
              path="/admin" 
              element={
                <AdminRoute>
                  <Admin />
                </AdminRoute>
              } 
            />
            <Route path="/post/:id" element={<ArticleDetail />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/listing/:id" element={<ListingDetail />} />
            <Route path="/messages" element={<Messages />} />
          </Routes>
        </div>
        
        {!isAdminRoute && (
          <aside className={`sidebar-area ${isSidebarOpen ? 'open' : ''}`}>
            <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>
            <Sidebar 
              activeCategory={activeCategory} 
              onCategoryChange={(cat) => {
                setActiveCategory(cat);
                setIsSidebarOpen(false); // Close on selection
              }} 
              isOpen={isSidebarOpen} 
              onClose={() => setIsSidebarOpen(false)}
            />
          </aside>
        )}
      </main>
    </div>
  );
}

export default App;
