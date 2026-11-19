import axios from 'axios';

const api = axios.create({
  // Override with REACT_APP_API_URL if the backend runs on another port
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  headers: {
    Accept: 'application/json',
  },
});

export default api;
