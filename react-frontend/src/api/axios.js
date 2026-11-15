import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  withCredentials: true,
  // React (localhost:3000) and Laravel (localhost:8000) are different origins,
  // so axios only sends the X-XSRF-TOKEN header if this is turned on
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
  },
});

export default api;
