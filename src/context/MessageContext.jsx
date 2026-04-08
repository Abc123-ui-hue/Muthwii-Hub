import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { sendMessageNotificationEmail } from '../services/EmailService';

const MessageContext = createContext();

export const useMessages = () => {
  const context = useContext(MessageContext);
  if (!context) throw new Error('useMessages must be used within a MessageProvider');
  return context;
};

const AUTO_REPLIES = [
  "Thanks for reaching out! We'll review your application shortly.",
  "Hi there! We appreciate your interest. Can you tell us more about your experience?",
  "Great to hear from you! Our team will get back to you within 24 hours.",
  "Thank you for applying! We're impressed by your profile. We'll be in touch.",
  "Hello! We received your message and will review it as soon as possible.",
];

const INITIAL_CONVERSATIONS = [
  {
    id: 'conv-1',
    contact: { name: 'Muthwii Core Technologies', avatar: 'M', role: 'Employer', verified: true },
    messages: [
      {
        id: 'msg-1',
        senderId: 'employer',
        text: 'Hello! We noticed your profile and are impressed by your background. Would you be interested in our Senior AI Engineer role?',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: true,
      },
      {
        id: 'msg-2',
        senderId: 'me',
        text: 'Yes, absolutely! I am very interested. What are the next steps?',
        timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
        read: true,
      },
      {
        id: 'msg-3',
        senderId: 'employer',
        text: "Excellent! We'd like to schedule a technical interview this week. Are you available Thursday at 10am EAT?",
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        read: false,
      },
    ],
    unread: 1,
    jobTitle: 'Senior AI Engineer',
  },
  {
    id: 'conv-2',
    contact: { name: 'FinTech Africa Ltd', avatar: 'F', role: 'Recruiter', verified: true },
    messages: [
      {
        id: 'msg-4',
        senderId: 'employer',
        text: 'Your application for the Financial Analyst role has been shortlisted. Please confirm your availability for a screening call.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: false,
      },
    ],
    unread: 1,
    jobTitle: 'Financial Analyst',
  },
  {
    id: 'conv-3',
    contact: { name: 'Kenya Digital Marketing', avatar: 'K', role: 'HR Manager', verified: false },
    messages: [
      {
        id: 'msg-5',
        senderId: 'employer',
        text: 'Thank you for your interest in our Creative Director position. Unfortunately, we have decided to move forward with other candidates at this time.',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        read: true,
      },
    ],
    unread: 0,
    jobTitle: 'Creative Director',
  },
];

export const MessageProvider = ({ children }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [isTyping, setIsTyping] = useState(null); // conversationId of typing indicator

  const totalUnread = conversations.reduce((sum, c) => sum + c.unread, 0);

  const sendMessage = useCallback((conversationId, text) => {
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: 'me',
      text,
      timestamp: new Date().toISOString(),
      read: true,
    };

    setConversations(prev =>
      prev.map(c =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, newMsg] }
          : c
      )
    );

    // Simulate employer typing & auto-reply after delay
    setIsTyping(conversationId);
    setTimeout(() => {
      setIsTyping(null);
      const reply = {
        id: `msg-${Date.now() + 1}`,
        senderId: 'employer',
        text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)],
        timestamp: new Date().toISOString(),
        read: false,
      };
      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, reply], unread: c.unread + 1 }
            : c
        )
      );
      // Simulate email notification for the reply
      const conv = conversations.find(c => c.id === conversationId);
      if (conv) sendMessageNotificationEmail(conv.contact.name, reply.text);
    }, 2200);
  }, [conversations]);

  const markAsRead = useCallback((conversationId) => {
    setConversations(prev =>
      prev.map(c =>
        c.id === conversationId
          ? {
              ...c,
              unread: 0,
              messages: c.messages.map(m => ({ ...m, read: true })),
            }
          : c
      )
    );
  }, []);

  const startConversation = useCallback((contact, jobTitle, initialMessage) => {
    const existingConv = conversations.find(
      c => c.contact.name === contact.name
    );
    if (existingConv) return existingConv.id;

    const newConv = {
      id: `conv-${Date.now()}`,
      contact,
      jobTitle,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderId: 'me',
          text: initialMessage,
          timestamp: new Date().toISOString(),
          read: true,
        },
      ],
      unread: 0,
    };
    setConversations(prev => [newConv, ...prev]);
    return newConv.id;
  }, [conversations]);

  return (
    <MessageContext.Provider
      value={{
        conversations,
        totalUnread,
        isTyping,
        sendMessage,
        markAsRead,
        startConversation,
      }}
    >
      {children}
    </MessageContext.Provider>
  );
};
