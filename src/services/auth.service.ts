/**
 * Authentication Service
 * Mock authentication for development
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config/constants';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

class AuthService {
  /**
   * Mock login - accepts any credentials
   * In production, this would call the backend API
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    // Mock token and user data
    const mockToken = `mock_token_${Date.now()}`;
    const mockUser: User = {
      id: 1,
      username: credentials.username,
      email: `${credentials.username}@inventory.com`,
      name: credentials.username.charAt(0).toUpperCase() + credentials.username.slice(1),
      role: 'Manager',
    };
    
    // Store in AsyncStorage
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, mockToken);
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(mockUser));
    
    return {
      token: mockToken,
      user: mockUser,
    };
  }
  
  /**
   * Logout - clear stored credentials
   */
  async logout(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
  }
  
  /**
   * Get current user from storage
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }
  
  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return !!token;
  }
  
  /**
   * Get auth token
   */
  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  }
}

export default new AuthService();
