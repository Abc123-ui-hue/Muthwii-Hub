import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Search, CheckCheck, Check, Shield, Clock, ChevronLeft } from 'lucide-react';
import { useMessages } from '../context/MessageContext';
import { useAuth } from '../context/AuthContext';
import './Messages.css';

const formatTime = (iso) => {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' });
};

const Messages = () => {
  const { conversations, totalUnread, isTyping, sendMessage, markAsRead } = useMessages();
  const { user } = useAuth();
  const [activeConvId, setActiveConvId] = useState(null);
  const [text, setText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'chat'
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const filtered = conversations.filter(c =>
    c.contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.jobTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeConv = conversations.find(c => c.id === activeConvId);

  const openConversation = (convId) => {
    setActiveConvId(convId);
    markAsRead(convId);
    setMobileView('chat');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConvId) return;
    sendMessage(activeConvId, text.trim());
    setText('');
  };

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages, isTyping]);

  return (
    <div className="messages-page animate-fade-in">
      <div className="messages-header glass">
        <div className="messages-title">
          <MessageSquare size={24} className="msg-icon" />
          <div>
            <h1>Messages</h1>
            <p>{totalUnread > 0 ? `${totalUnread} unread message${totalUnread > 1 ? 's' : ''}` : 'All caught up!'}</p>
          </div>
        </div>
      </div>

      <div className="messages-body">
        {/* ─── Conversation List ─── */}
        <div className={`conv-list glass ${mobileView === 'chat' ? 'hidden-mobile' : ''}`}>
          <div className="conv-search">
            <Search size={16} />
            <input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          {filtered.length === 0 && (
            <div className="conv-empty">
              <MessageSquare size={40} />
              <p>No conversations yet</p>
            </div>
          )}

          {filtered.map(conv => (
            <div
              key={conv.id}
              className={`conv-item ${activeConvId === conv.id ? 'active' : ''} ${conv.unread > 0 ? 'has-unread' : ''}`}
              onClick={() => openConversation(conv.id)}
            >
              <div className="conv-avatar">
                {conv.contact.avatar}
                {conv.contact.verified && <span className="verified-dot" title="Verified Employer">✓</span>}
              </div>
              <div className="conv-info">
                <div className="conv-name-row">
                  <span className="conv-name">{conv.contact.name}</span>
                  <span className="conv-time">{formatTime(conv.messages[conv.messages.length - 1].timestamp)}</span>
                </div>
                <div className="conv-preview-row">
                  <span className="conv-preview">
                    {conv.messages[conv.messages.length - 1].senderId === 'me' && '↑ '}
                    {conv.messages[conv.messages.length - 1].text}
                  </span>
                  {conv.unread > 0 && (
                    <span className="unread-badge">{conv.unread}</span>
                  )}
                </div>
                <span className="conv-job-tag">{conv.jobTitle}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Chat Thread ─── */}
        <div className={`chat-panel ${mobileView === 'list' ? 'hidden-mobile' : ''}`}>
          {!activeConv ? (
            <div className="chat-empty glass">
              <MessageSquare size={64} className="empty-icon" />
              <h3>Select a conversation</h3>
              <p>Choose a message from the left to start chatting with employers.</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="chat-header glass">
                <button className="back-mobile" onClick={() => setMobileView('list')}>
                  <ChevronLeft size={20} />
                </button>
                <div className="chat-avatar">{activeConv.contact.avatar}</div>
                <div className="chat-contact-info">
                  <div className="chat-contact-name">
                    {activeConv.contact.name}
                    {activeConv.contact.verified && (
                      <Shield size={14} className="verified-shield" title="Verified Employer" />
                    )}
                  </div>
                  <div className="chat-contact-role">{activeConv.contact.role} · Re: {activeConv.jobTitle}</div>
                </div>
                <div className="chat-status-dot" />
              </div>

              {/* Messages Thread */}
              <div className="chat-messages">
                <div className="chat-date-divider">
                  <span>Today</span>
                </div>

                {activeConv.messages.map((msg, idx) => {
                  const isMe = msg.senderId === 'me';
                  return (
                    <div key={msg.id} className={`msg-bubble-wrap ${isMe ? 'me' : 'them'}`}>
                      {!isMe && (
                        <div className="bubble-avatar">{activeConv.contact.avatar}</div>
                      )}
                      <div className={`msg-bubble ${isMe ? 'mine' : 'theirs'}`}>
                        <p>{msg.text}</p>
                        <div className="msg-meta">
                          <Clock size={10} />
                          <span>{formatTime(msg.timestamp)}</span>
                          {isMe && (
                            msg.read
                              ? <CheckCheck size={12} className="read-tick" />
                              : <Check size={12} className="sent-tick" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Typing indicator */}
                {isTyping === activeConvId && (
                  <div className="msg-bubble-wrap them">
                    <div className="bubble-avatar">{activeConv.contact.avatar}</div>
                    <div className="msg-bubble theirs typing-bubble">
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>

              {/* Input Bar */}
              <form className="chat-input-bar glass" onSubmit={handleSend}>
                <input
                  ref={inputRef}
                  className="chat-input"
                  placeholder="Type a message..."
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend(e)}
                />
                <button
                  type="submit"
                  className={`chat-send-btn ${text.trim() ? 'active' : ''}`}
                  disabled={!text.trim()}
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
