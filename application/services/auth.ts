import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types/index';

const USER_TOKEN_KEY = 'userToken';
const USER_DATA_KEY = 'userData';

export const authService = {
  // Store user token and data
  setUser: async (token: string, user: User) => {
    try {
      await AsyncStorage.setItem(USER_TOKEN_KEY, token);
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  },

  // Get stored user token
  getToken: async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(USER_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },

  // Get stored user data
  getUser: async (): Promise<User | null> => {
    try {
      const userData = await AsyncStorage.getItem(USER_DATA_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  },

  // Check if user is authenticated
  isAuthenticated: async (): Promise<boolean> => {
    const token = await authService.getToken();
    return !!token;
  },

  // Logout user
  logout: async () => {
    try {
      await AsyncStorage.removeItem(USER_TOKEN_KEY);
      await AsyncStorage.removeItem(USER_DATA_KEY);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  },
};