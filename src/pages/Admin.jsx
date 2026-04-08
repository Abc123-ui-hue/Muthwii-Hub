import React, { useState, useEffect } from 'react';
import { useAdmin } from '../context/AdminContext';
import { useAds } from '../context/AdContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { 
  LayoutDashboard, 
  Megaphone, 
  Users, 
  ShieldAlert, 
  BarChart3, 
  ArrowUpRight, 
  TrendingUp, 
  DollarSign,
  CheckCircle,
  X,
  Trash2,
  MoreVertical,
  Plus,
  ShoppingBag,
  FileText
} from 'lucide-react';
import './Admin.css';

const Admin = () => {
  const { stats, users, categories, approveAd, rejectAd, banUser, addCategory, deleteCategory, deleteListing, payments, verifyPayment } = useAdmin();
  const { ads } = useAds();
  const { listings } = useMarketplace();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [newCat, setNewCat] = useState('');

  const [localAds, setLocalAds] = useState([]);

  useEffect(() => {
    // Sync with AdContext but add local moderation state for this session
    setLocalAds(ads);
  }, [ads]);

  const handleApprove = (id) => {
    approveAd(id);
    setLocalAds(prev => prev.map(a => a.id === id ? { ...a, status: 'Active' } : a));
  };

  const handleReject = (id) => {
    rejectAd(id);
    setLocalAds(prev => prev.map(a => a.id === id ? { ...a, status: 'Rejected' } : a));
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar glass">
        <div className="admin-brand">
          <ShieldAlert size={24} className="brand-icon" />
          <span>Muthwii Admin</span>
        </div>
        
        <nav className="admin-nav">
          {[
            { id: 'Dashboard', icon: <LayoutDashboard size={20} /> },
            { id: 'Ads', icon: <Megaphone size={20} /> },
            { id: 'Listings', icon: <ShoppingBag size={20} /> },
            { id: 'Ledger', icon: <FileText size={20} /> },
            { id: 'Users', icon: <Users size={20} /> },
            { id: 'Analytics', icon: <BarChart3 size={20} /> }
          ].map(item => (
            <button 
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.id}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div className="profile-info">
              <div className="name">Super Admin</div>
              <div className="role">Platform Owner</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h2>{activeTab}</h2>
          <div className="header-actions">
            <button className="primary-btn">
              <Plus size={18} /> New Report
            </button>
          </div>
        </header>

        {activeTab === 'Dashboard' && (
          <div className="dashboard-content animate-fade-in">
            <div className="stats-grid">
              <div className="stat-card glass">
                <div className="stat-header">
                  <div className="stat-icon revenue"><DollarSign size={20} /></div>
                  <span className="stat-label">Total Revenue</span>
                  <div className="trendUp"><ArrowUpRight size={14} /> 12%</div>
                </div>
                <div className="stat-value">Ksh {stats.totalRevenue.toLocaleString()}</div>
                <div className="stat-footer">Across all premium campaigns</div>
              </div>
              
              <div className="stat-card glass">
                <div className="stat-header">
                  <div className="stat-icon traffic"><TrendingUp size={20} /></div>
                  <span className="stat-label">Daily Traffic</span>
                  <div className="trendUp"><ArrowUpRight size={14} /> 5.4k</div>
                </div>
                <div className="stat-value">{stats.dailyTraffic.toLocaleString()}</div>
                <div className="stat-footer">Active sessions today</div>
              </div>

              <div className="stat-card glass">
                <div className="stat-header">
                  <div className="stat-icon ads"><Megaphone size={20} /></div>
                  <span className="stat-label">Active Ads</span>
                  <span className="pending-count">{stats.pendingAds} pending</span>
                </div>
                <div className="stat-value">{stats.activeAds}</div>
                <div className="stat-footer">Live display campaigns</div>
              </div>
            </div>

            <div className="dashboard-sections">
              <div className="recent-activity glass">
                <h3>Category Management</h3>
                <div className="category-manager">
                  <div className="category-tags">
                    {categories.map(cat => (
                      <span key={cat} className="cat-tag">
                        {cat} <button onClick={() => deleteCategory(cat)}><X size={14} /></button>
                      </span>
                    ))}
                  </div>
                  <div className="add-cat">
                    <input 
                      type="text" 
                      placeholder="Add new category..." 
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value)}
                    />
                    <button className="add-btn" onClick={() => { if(newCat) { addCategory(newCat); setNewCat(''); } }}>
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="quick-actions glass">
                <h3>System Health</h3>
                <div className="health-metrics">
                  <div className="metric">
                    <span>Server Status</span>
                    <span className="status-online">Operational</span>
                  </div>
                  <div className="metric">
                    <span>Database</span>
                    <span className="status-online">Healthy</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Ads' && (
          <div className="admin-table-container glass animate-fade-in">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ad Campaign</th>
                  <th>Level</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {localAds.map(ad => (
                  <tr key={ad.id}>
                    <td>
                      <div className="ad-cell">
                        <img src={ad.image} alt="" className="ad-mini" />
                        <div className="ad-info">
                          <div className="title">{ad.title}</div>
                          <div className="sponsor">By {ad.sponsor}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`level-pill ${ad.level}`}>{ad.level}</span></td>
                    <td>Ksh {ad.price?.toLocaleString() || '1,000'}</td>
                    <td><span className={`status-pill ${ad.status}`}>{ad.status}</span></td>
                    <td>
                      <div className="table-actions">
                        <button className="approve-btn" onClick={() => handleApprove(ad.id)} title="Approve">
                          <CheckCircle size={18} />
                        </button>
                        <button className="reject-btn" onClick={() => handleReject(ad.id)} title="Reject">
                          <X size={18} />
                        </button>
                        <button className="more-btn"><MoreVertical size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'Users' && (
          <div className="admin-table-container glass animate-fade-in">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar-mini">{user.username ? user.username[0] : 'U'}</div>
                        <div className="user-info">
                          <div className="name">{user.username}</div>
                          <div className="email">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{user.role}</td>
                    <td><span className={`status-pill ${user.status}`}>{user.status}</span></td>
                    <td>{user.date_joined ? new Date(user.date_joined).toLocaleDateString() : 'Mar 2026'}</td>
                    <td>
                      <div className="table-actions">
                        <button className="ban-btn" onClick={() => banUser(user.id)}>
                          <ShieldAlert size={18} />
                        </button>
                        <button className="delete-btn"><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'Listings' && (
          <div className="admin-table-container glass animate-fade-in">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Location</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="ad-cell">
                        <img src={item.image} alt="" className="ad-mini" />
                        <div className="ad-info">
                          <div className="title">{item.title}</div>
                          <div className="sponsor">By User {item.user_id.slice(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td>Ksh {item.price}</td>
                    <td>{item.location}</td>
                    <td>
                      <div className="table-actions">
                        <button className="delete-btn" onClick={() => deleteListing(item.id)} title="Remove Listing">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'Ledger' && (
          <div className="admin-table-container glass animate-fade-in">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Date</th>
                  <th>User / Phone</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments?.map(payment => (
                  <tr key={payment._id || payment.id}>
                    <td>
                      <div className="ad-cell">
                        <div className="user-avatar-mini" style={{background: '#10b981'}}><DollarSign size={14} color="white" /></div>
                        <div className="ad-info">
                          <div className="title" style={{fontFamily: 'monospace', fontSize: '0.8rem'}}>{payment.checkoutRequestID || payment.id}</div>
                          <div className="sponsor">{payment.paymentMethod || 'MPESA_STK'}</div>
                        </div>
                      </div>
                    </td>
                    <td>{new Date(payment.createdAt || payment.created_at || Date.now()).toLocaleDateString()}</td>
                    <td>{payment.phoneNumber || 'N/A'}</td>
                    <td>{payment.transactionType || payment.type || 'GENERAL'}</td>
                    <td><strong className="text-emerald-400">Ksh {payment.amount}</strong></td>
                    <td><span className={`status-pill ${payment.status}`}>{payment.status}</span></td>
                    <td>
                      <div className="table-actions">
                        {payment.status === 'COMPLETED' ? (
                          <button className="approve-btn" onClick={() => verifyPayment(payment._id || payment.id)} title="Verify Manual Payment">
                            <CheckCircle size={18} />
                          </button>
                        ) : (
                          <span style={{opacity: 0.5, fontSize: '0.8rem'}}>No Action</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {(!payments || payments.length === 0) && (
                  <tr>
                    <td colSpan="7" style={{textAlign: 'center', padding: '3rem'}}>No transactions found in Ledger.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'Analytics' && (
          <div className="analytics-content animate-fade-in">
            <div className="analytics-main-grid">
              <div className="chart-container glass">
                <div className="chart-header">
                  <h3>Revenue Overview (30 Days)</h3>
                  <div className="chart-period">Last 30 Days</div>
                </div>
                <div className="revenue-chart">
                  {/* Simple SVG Chart Representation */}
                  <svg viewBox="0 0 800 200" className="chart-svg">
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path 
                      d="M0,150 Q50,140 100,160 T200,120 T300,140 T400,100 T500,130 T600,80 T700,110 T800,90 L800,200 L0,200 Z" 
                      fill="url(#chartGradient)" 
                    />
                    <path 
                      d="M0,150 Q50,140 100,160 T200,120 T300,140 T400,100 T500,130 T600,80 T700,110 T800,90" 
                      fill="none" 
                      stroke="#3b82f6" 
                      strokeWidth="3" 
                      className="chart-line"
                    />
                    {/* Points */}
                    {[100, 200, 300, 400, 500, 600, 700].map((x, i) => (
                      <circle key={i} cx={x} cy={100 + Math.random() * 50} r="4" fill="#3b82f6" />
                    ))}
                  </svg>
                </div>
                <div className="chart-labels">
                  <span>Week 1</span>
                  <span>Week 2</span>
                  <span>Week 3</span>
                  <span>Week 4</span>
                </div>
              </div>

              <div className="analytics-sidebar-grid">
                <div className="breakdown-card glass">
                  <h3>Traffic Sources</h3>
                  <div className="source-list">
                    <div className="source-item">
                      <div className="source-info">
                        <span>Direct</span>
                        <span>45%</span>
                      </div>
                      <div className="progress-bar"><div className="progress" style={{ width: '45%', background: '#3b82f6' }}></div></div>
                    </div>
                    <div className="source-item">
                      <div className="source-info">
                        <span>Social Media</span>
                        <span>32%</span>
                      </div>
                      <div className="progress-bar"><div className="progress" style={{ width: '32%', background: '#ec4899' }}></div></div>
                    </div>
                    <div className="source-item">
                      <div className="source-info">
                        <span>Referrals</span>
                        <span>18%</span>
                      </div>
                      <div className="progress-bar"><div className="progress" style={{ width: '18%', background: '#10b981' }}></div></div>
                    </div>
                  </div>
                </div>

                <div className="analytics-card glass">
                  <h3>Revenue Breakdown</h3>
                  <div className="revenue-list">
                    {Object.entries(stats.revenueByType || {}).map(([type, amount]) => {
                      const percentage = stats.totalRevenue > 0 ? (amount / stats.totalRevenue) * 100 : 0;
                      return (
                        <div key={type} className="revenue-item">
                          <div className="revenue-item-header">
                            <span>{type}</span>
                            <span>Ksh {amount.toLocaleString()}</span>
                          </div>
                          <div className="progress-bar-bg">
                            <div 
                              className="progress-bar-fill" 
                              style={{ 
                                width: `${percentage}%`, 
                                backgroundColor: type === 'Ad Campaign' ? '#3b82f6' : 
                                                 type === 'Marketplace Promotion' ? '#10b981' : 
                                                 '#ec4899' 
                              }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="avg-order-metric">
                    <span>Avg. Revenue Per Lead</span>
                    <strong>Ksh {(stats.totalRevenue / Math.max(1, db.payments.getAll().length)).toFixed(2)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
