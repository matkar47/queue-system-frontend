import axios from '../utils/axiosConfig';
import { AuthResponse, LoginRequest, CreateUserRequest, UserDTO } from '../types';

export const authService = {
  register: async (userData: CreateUserRequest): Promise<AuthResponse> => {
    const response = await axios.post<AuthResponse>('/api/auth/register', userData);
    return response.data;
  },

  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await axios.post<AuthResponse>('/api/auth/login', credentials);
    return response.data;
  },

  googleLogin: async (googleData: {
    googleId: string;
    email: string;
    firstName: string;
    lastName: string;
  }): Promise<AuthResponse> => {
    const response = await axios.post<AuthResponse>('/api/auth/google', googleData);
    return response.data;
  },

  getCurrentUser: async (): Promise<UserDTO> => {
    const response = await axios.get<UserDTO>('/api/auth/me');
    return response.data;
  },

  logout: async (): Promise<void> => {
    await axios.post('/api/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  validateToken: async (): Promise<{ valid: boolean; user?: UserDTO }> => {
    try {
      const response = await axios.get('/api/auth/validate');
      return response.data;
    } catch (error) {
      return { valid: false };
    }
  },

  clearLocalAuth: (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  setAuthData: (token: string, user: UserDTO): void => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  getAuthData: (): { token: string | null; user: UserDTO | null } => {
    const token = localStorage.getItem('token');
    const userString = localStorage.getItem('user');
    
    let user: UserDTO | null = null;
    if (userString) {
      try {
        user = JSON.parse(userString);
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
      }
    }

    return { token, user };
  }
};
