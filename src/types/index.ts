export enum UserRoleEnum {
  ADMIN = 'ADMIN',
  DOCTOR = 'DOCTOR',
  PATIENT = 'PATIENT'
}

export enum AppointmentStatusEnum {
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum PaymentStatusEnum {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export enum ReferralStatusEnum {
  ACTIVE = 'ACTIVE',
  USED = 'USED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED'
}

export interface UserDTO {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  age: number;
  pesel?: string;
  role: UserRoleEnum;
  googleId?: string;
}

export interface DoctorDTO {
  id: number;
  user: UserDTO;
  officeNumber?: string;
  avgDelay?: number;
  avgAppointmentDuration?: number;
}

export interface AppointmentDTO {
  id: number;
  patient: UserDTO;
  doctor: DoctorDTO;
  appointmentDate: string;
  appointmentTime: string;
  status: AppointmentStatusEnum;
  price?: number;
  queueNumber?: number;
  symptoms?: string;
  predictedWaitSeconds?: number;
}

export interface AppointmentWithWaitTimeDTO {
  appointment: AppointmentDTO;
  estimatedWaitTime: string;
  waitTimeMinutes?: number;
  waitTimePredicted: boolean;
  paymentClientSecret?: string;
  paymentId?: number;
  paymentAmount?: string;
  paymentRequired?: boolean;
}

export interface PaymentDTO {
  id: number;
  appointment: AppointmentDTO;
  amount: number;
  status: PaymentStatusEnum;
  isOfflineApproved?: boolean;
}

export interface DailyQueueDTO {
  id: number;
  doctor: DoctorDTO;
  date: string;
  currentNumber?: number;
}

export interface CreateReferralRequest {
  patientId: number;
  issuingDoctorId: number;
  specialization: string;
  reason: string;
  validUntil: string;
}

export interface ReferralDTO {
  id: number;
  patient: UserDTO;
  issuingDoctor: DoctorDTO;
  issueDate: string;
  validUntil: string;
  status: ReferralStatusEnum;
  referenceNumber: string;
  specialization: string;
  reason: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateUserRequest {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  age?: number;
  role: UserRoleEnum;
  googleId?: string;
  pesel?: string;
}

export interface CreateDoctorRequest {
  userId: number;
  officeNumber?: string;
}

export interface CreateAppointmentRequest {
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  endTime: string;
  price?: number;
  symptoms?: string;
}

export interface UpdateAppointmentStatusRequest {
  status: AppointmentStatusEnum;
}

export interface UpdatePasswordRequest {
  newPassword: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  user: UserDTO;
}

export interface QueueStatusResponse {
  appointment: AppointmentDTO;
  currentNumber: number;
  peopleAhead: number;
  statusMessage: string;
}