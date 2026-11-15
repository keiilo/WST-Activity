import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import api from './axios';

const AuthContext = createContext(null);

// Sanctum CSRF handshake: sets the XSRF-TOKEN cookie before any POST
const getCsrfCookie = () =>
  axios.get('http://localhost:8000/sanctum/csrf-cookie', { withCredentials: true });

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const response = await api.get('auth/me');
        setUser(response.data.data);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    initializeAuth();
  }, []);

  const login = async (email, password) => {
    await getCsrfCookie();
    const response = await api.post('auth/login', { email, password });
    setUser(response.data.data);
  };

  const register = async (name, email, password, passwordConfirmation) => {
    await getCsrfCookie();
    const response = await api.post('auth/register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    });
    setUser(response.data.data);
  };

  // Saves the About Me fields and refreshes the signed-in user
  const updateProfile = async (profile) => {
    const response = await api.put('auth/profile', profile);
    setUser(response.data.data);
    return response.data.message;
  };

  const logout = async () => {
    try {
      await api.post('auth/logout');
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

// Laravel validation errors look like { message, errors: { field: [messages] } }.
// Returns the first field message, else the top-level message.
export const getErrorMessage = (err, fallback) => {
  const responseData = err && err.response && err.response.data;
  const fieldErrors = responseData && responseData.errors;
  const firstFieldError = fieldErrors ? Object.values(fieldErrors)[0] : null;

  return (
    (firstFieldError && firstFieldError[0]) ||
    (responseData && responseData.message) ||
    (err && err.message) ||
    fallback
  );
};
