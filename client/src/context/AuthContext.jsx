import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('college_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Login Function using ES6 Arrow Function & Axios
  const login = async (role, username, password, collegeId) => {
    setLoading(true);
    setError(null);
    try {
      const selectedCollegeId = collegeId || sessionStorage.getItem('selectedCollegeId');
      const response = await api.post('/auth/login', {
        role,
        username,
        password,
        collegeId: selectedCollegeId
      });
      const userData = response.data;
      setUser(userData);
      localStorage.setItem('college_user', JSON.stringify(userData));
      if (selectedCollegeId) {
        sessionStorage.setItem('selectedCollegeId', selectedCollegeId);
      }
      setLoading(false);
      return userData;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check credentials.';
      setError(message);
      setLoading(false);
      throw new Error(message);
    }
  };

  // Logout Function
  const logout = () => {
    setUser(null);
    localStorage.removeItem('college_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error, setError }}>
      {children}
    </AuthContext.Provider>
  );
};
