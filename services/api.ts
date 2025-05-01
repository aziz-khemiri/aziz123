import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API URLs
export const API_BASE_URL = 'https://brown-baboons-glow.loca.lt/api';
export const API_AI_URL = 'https://wicked-things-own.loca.lt';

// Create axios instances for our different API services
export const mainApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const aiApi = axios.create({
  baseURL: API_AI_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests when available
mainApi.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@health_app_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle common responses and errors
mainApi.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle unauthorized errors (401)
    if (error.response && error.response.status === 401) {
      // Clear token and user data
      AsyncStorage.removeItem('@health_app_token');
      AsyncStorage.removeItem('@health_app_user');
      // You might want to trigger navigation to login screen here
    }
    return Promise.reject(error);
  }
);

export default {
  mainApi,
  aiApi,
};
