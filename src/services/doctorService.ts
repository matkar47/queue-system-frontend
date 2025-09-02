import axios from '../utils/axiosConfig';
import { DoctorDTO, CreateDoctorRequest } from '../types';

export const doctorService = {
  create: async (doctorData: CreateDoctorRequest): Promise<DoctorDTO> => {
    const response = await axios.post<DoctorDTO>('/api/doctors', doctorData);
    return response.data;
  },

  getById: async (id: number): Promise<DoctorDTO> => {
    const response = await axios.get<DoctorDTO>(`/api/doctors/${id}`);
    return response.data;
  },

  findByUserId: async (userId: number): Promise<DoctorDTO | null> => {
    try {
      const response = await axios.get<DoctorDTO>(`/api/doctors/user/${userId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  getAll: async (): Promise<DoctorDTO[]> => {
    const response = await axios.get<DoctorDTO[]>('/api/doctors');
    return response.data;
  },

  update: async (id: number, doctorData: CreateDoctorRequest): Promise<DoctorDTO> => {
    const response = await axios.put<DoctorDTO>(`/api/doctors/${id}`, doctorData);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axios.delete(`/api/doctors/${id}`);
  }
};