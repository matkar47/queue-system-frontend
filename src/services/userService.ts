import axios from '../utils/axiosConfig';
import { UserDTO, CreateUserRequest, UpdatePasswordRequest, UserRoleEnum } from '../types';

export const userService = {
  create: async (userData: CreateUserRequest): Promise<UserDTO> => {
    const response = await axios.post<UserDTO>('/api/users', userData);
    return response.data;
  },

  getById: async (id: number): Promise<UserDTO> => {
    const response = await axios.get<UserDTO>(`/api/users/${id}`);
    return response.data;
  },

  getByEmail: async (email: string): Promise<UserDTO> => {
    const response = await axios.get<UserDTO>(`/api/users/email/${email}`);
    return response.data;
  },

  getAll: async (role?: UserRoleEnum): Promise<UserDTO[]> => {
    const params = role ? { role } : {};
    const response = await axios.get<UserDTO[]>('/api/users', { params });
    return response.data;
  },

  getAllPatients: async (): Promise<UserDTO[]> => {
    const response = await axios.get<UserDTO[]>('/api/users/patients');
    return response.data;
  },

  getAllDoctors: async (): Promise<UserDTO[]> => {
    const response = await axios.get<UserDTO[]>('/api/users/doctors');
    return response.data;
  },

  update: async (id: number, userData: UserDTO): Promise<UserDTO> => {
    const response = await axios.put<UserDTO>(`/api/users/${id}`, userData);
    return response.data;
  },

  updatePassword: async (id: number, passwordData: UpdatePasswordRequest): Promise<UserDTO> => {
    const response = await axios.put<UserDTO>(`/api/users/${id}/password`, passwordData);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axios.delete(`/api/users/${id}`);
  }
};
