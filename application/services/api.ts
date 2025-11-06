import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, CreateNoteRequest, UpdateNoteRequest, LoginRequest, RegisterRequest, AuthResponse, User } from '../types/index';

const API_BASE_URL = 'https://todo-service-co6n.onrender.com/api'; // Change to your server IP

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 403) {
      // Token expired or invalid
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
      // You might want to redirect to login screen here
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials: LoginRequest) => api.post<AuthResponse>('/auth/login', credentials),
  register: (credentials: RegisterRequest) => api.post<AuthResponse>('/auth/register', credentials),
};

export const notesAPI = {
  getAllNotes: (search = '') => api.get<Note[]>(`/notes${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getNote: (id: string) => api.get<Note>(`/notes/${id}`),
  createNote: (note: CreateNoteRequest) => api.post<Note>('/notes', note),
  updateNote: (id: string, note: UpdateNoteRequest) => api.put(`/notes/${id}`, note),
  deleteNote: (id: string) => api.delete(`/notes/${id}`),
  togglePin: (id: string) => api.patch(`/notes/${id}/pin`),
};

export const userAPI = {
  getProfile: () => api.get<User>('/user/profile'),
};

export default api;