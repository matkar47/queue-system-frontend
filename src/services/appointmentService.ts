import axios from '../utils/axiosConfig';
import { AppointmentDTO, CreateAppointmentRequest, UpdateAppointmentStatusRequest, AppointmentStatusEnum, AppointmentWithWaitTimeDTO, QueueStatusResponse } from '../types';

export const appointmentService = {
  create: async (appointmentData: CreateAppointmentRequest): Promise<AppointmentDTO> => {
    const response = await axios.post<AppointmentDTO>('/api/appointments', appointmentData);
    return response.data;
  },

  createWithWaitTime: async (appointmentData: CreateAppointmentRequest): Promise<AppointmentWithWaitTimeDTO> => {
    const response = await axios.post<AppointmentWithWaitTimeDTO>('/api/appointments/with-wait-time', appointmentData);
    return response.data;
  },

  getById: async (id: number): Promise<AppointmentDTO> => {
    const response = await axios.get<AppointmentDTO>(`/api/appointments/${id}`);
    return response.data;
  },

  getAll: async (): Promise<AppointmentDTO[]> => {
    const response = await axios.get<AppointmentDTO[]>('/api/appointments');
    return response.data;
  },

  getByPatient: async (patientId: number): Promise<AppointmentDTO[]> => {
    const response = await axios.get<AppointmentDTO[]>(`/api/appointments/patient/${patientId}`);
    return response.data;
  },

  getByDoctorAndDate: async (doctorId: number, date: string): Promise<AppointmentDTO[]> => {
    const response = await axios.get<AppointmentDTO[]>(`/api/appointments/doctor/${doctorId}`, {
      params: { date }
    });
    return response.data;
  },

  getByStatus: async (status: AppointmentStatusEnum): Promise<AppointmentDTO[]> => {
    const response = await axios.get<AppointmentDTO[]>(`/api/appointments/status/${status}`);
    return response.data;
  },

  getDoctorQueue: async (doctorId: number, date: string): Promise<AppointmentDTO[]> => {
    const response = await axios.get<AppointmentDTO[]>(`/api/appointments/queue/${doctorId}`, {
      params: { date }
    });
    return response.data;
  },

  updateStatus: async (id: number, statusData: UpdateAppointmentStatusRequest): Promise<AppointmentDTO> => {
    const response = await axios.put<AppointmentDTO>(`/api/appointments/${id}/status`, statusData);
    return response.data;
  },

  update: async (id: number, appointmentData: CreateAppointmentRequest): Promise<AppointmentDTO> => {
    const response = await axios.put<AppointmentDTO>(`/api/appointments/${id}`, appointmentData);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axios.delete(`/api/appointments/${id}`);
  },

  getAvailableTimes: async (doctorId: number, date: string): Promise<string[]> => {
  const response = await axios.get<string[]>(`/api/appointments/doctor/${doctorId}/available-times`, {
    params: { date }
  });
  return response.data;
},

  getCurrentQueueNumber: async (doctorId: number, date: string): Promise<number> => {
    const response = await axios.get<number>(`/api/appointments/queue/${doctorId}/current`, {
      params: { date }
    });
    return response.data;
  },

  advanceQueue: async (doctorId: number, date: string): Promise<void> => {
    await axios.post(`/api/appointments/queue/${doctorId}/advance`, null, {
      params: { date }
    });
  },
  getPatientQueueStatus: async (patientId: number, doctorId: number, date: string): Promise<QueueStatusResponse> => {
  const response = await axios.get<QueueStatusResponse>(
    `/api/appointments/patient/${patientId}/queue-status`, 
    {
      params: { doctorId, date }
    }
  );
  return response.data;
  },

  refreshWaitTime: async (appointmentId: number): Promise<AppointmentDTO> => {
    const response = await axios.put<AppointmentDTO>(`/api/appointments/${appointmentId}/refresh-wait-time`);
    return response.data;
  },
  confirmPayment: async (appointmentId: number, paymentId: number): Promise<AppointmentDTO> => {
  console.log("➡️ Sending confirmPayment:", appointmentId, paymentId);
  const response = await axios.post<AppointmentDTO>(
    `/api/appointments/${appointmentId}/confirm-payment/${paymentId}`
  );
  console.log("⬅️ Received confirmPayment:", response.data);
  return response.data;
}

};