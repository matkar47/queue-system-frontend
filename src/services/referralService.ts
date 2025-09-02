import axios from '../utils/axiosConfig';

export interface CreateReferralRequest {
  patientId: number;
  issuingDoctorId: number;
  specialization: string;
  reason: string;
  validUntil: string; // YYYY-MM-DD format
}

export interface ReferralDTO {
  id: number;
  patient: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    pesel: string;
  };
  issuingDoctor: {
    id: number;
    user: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
    };
    officeNumber?: string;
  };
  issueDate: string;
  validUntil: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'CANCELLED';
  referenceNumber: string;
  specialization: string;
  reason: string;
}

export const referralService = {
  create: async (referralData: CreateReferralRequest): Promise<ReferralDTO> => {
    const response = await axios.post<ReferralDTO>('/api/referrals', referralData);
    return response.data;
  },

  getById: async (id: number): Promise<ReferralDTO> => {
    const response = await axios.get<ReferralDTO>(`/api/referrals/${id}`);
    return response.data;
  },

  getByReferenceNumber: async (referenceNumber: string): Promise<ReferralDTO> => {
    const response = await axios.get<ReferralDTO>(`/api/referrals/reference/${referenceNumber}`);
    return response.data;
  },

  getAll: async (): Promise<ReferralDTO[]> => {
    const response = await axios.get<ReferralDTO[]>('/api/referrals');
    return response.data;
  },

  getByPatient: async (patientId: number): Promise<ReferralDTO[]> => {
    const response = await axios.get<ReferralDTO[]>(`/api/referrals/patient/${patientId}`);
    return response.data;
  },

  getByDoctor: async (doctorId: number): Promise<ReferralDTO[]> => {
    const response = await axios.get<ReferralDTO[]>(`/api/referrals/doctor/${doctorId}`);
    return response.data;
  },

  getActiveByPatient: async (patientId: number): Promise<ReferralDTO[]> => {
    const response = await axios.get<ReferralDTO[]>(`/api/referrals/patient/${patientId}/active`);
    return response.data;
  },

  updateStatus: async (id: number, status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'CANCELLED'): Promise<ReferralDTO> => {
    const response = await axios.put<ReferralDTO>(`/api/referrals/${id}/status`, { status });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axios.delete(`/api/referrals/${id}`);
  }
};