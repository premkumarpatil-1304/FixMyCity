import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);
    
    const response = await api.post('/auth/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },
  
  register: async (email: string, password: string, full_name: string) => {
    const response = await api.post('/auth/register', {
      email,
      password,
      full_name,
    });
    return response.data;
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
};

// Ideas API
export const ideasAPI = {
  getIdeas: async (skip = 0, limit = 10) => {
    const response = await api.get(`/ideas/?skip=${skip}&limit=${limit}`);
    return response.data;
  },
  
  getIdea: async (id: string) => {
    const response = await api.get(`/ideas/${id}`);
    return response.data;
  },
  
  createIdea: async (idea: {
    title: string;
    description: string;
    category: string;
    location?: string;
  }) => {
    const response = await api.post('/ideas/', idea);
    return response.data;
  },
  
  deleteIdea: async (id: string) => {
    const response = await api.delete(`/ideas/${id}`);
    return response.data;
  },
  
  voteOnIdea: async (id: string, voteType: 'upvote' | 'downvote') => {
    const response = await api.post(`/ideas/${id}/vote?vote_type=${voteType}`);
    return response.data;
  },
};

export default api;