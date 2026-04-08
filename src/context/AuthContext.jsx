import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configure Axios defaults globally
  const setAuthToken = (token) => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('muthwii_token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('muthwii_token');
    }
  };

  useEffect(() => {
    // Check for existing JWT session
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('muthwii_token');
      if (savedToken) {
        setAuthToken(savedToken);
        try {
          const res = await axios.get('/api/auth/me');
          // Support both `_id` and `id` for frontend backward compatibility
          setUser({ ...res.data, id: res.data._id || res.data.id });
        } catch (error) {
          console.error('Session expired or invalid:', error);
          setAuthToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      
      const res = await axios.post('/api/auth/login', { email: cleanEmail, password });
      
      // If server requests an OTP instead of giving JWT immediately
      if (res.data.requiresOtp) {
        return { success: true, requiresOtp: true };
      }

      const { token, ...userData } = res.data;
      setAuthToken(token);
      setUser({ ...userData, id: userData._id });
      
      return { success: true, requiresOtp: false };
    } catch (error) {
      console.error('Login Failed:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Network error or invalid credentials' 
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      
      const res = await axios.post('/api/auth/register', { 
        username: name, 
        email: cleanEmail, 
        password 
      });
      
      if (res.data.requiresOtp) {
        return { success: true, requiresOtp: true };
      }
      
      const { token, ...userData } = res.data;
      setAuthToken(token);
      setUser({ ...userData, id: userData._id });
      
      return { success: true, requiresOtp: false };
    } catch (error) {
      console.error('Registration Failed:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const verifyOtp = async (email, code) => {
    try {
      const res = await axios.post('/api/auth/verify-otp', { email: email.trim().toLowerCase(), code });
      const { token, ...userData } = res.data;
      setAuthToken(token);
      setUser({ ...userData, id: userData._id });
      return { success: true };
    } catch (error) {
      console.error('OTP Check Failed:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Invalid or expired code' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    setAuthToken(null);
  };

  const updateProfile = async (updatedData) => {
    try {
      const res = await axios.put('/api/auth/profile', updatedData);
      // Merge updated fields into current user state
      setUser(prev => ({ ...prev, ...res.data, id: res.data._id }));
      return { success: true };
    } catch (error) {
      console.error('Update Profile Failed:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed',
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyOtp, logout, updateProfile, isAdmin: user?.role === 'ADMIN' }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
