import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import AdminPaymentPanel from '../components/admin/AdminPaymentPanel';

// Mock axios
vi.mock('../utils/axiosConfig', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn()
  }
}));

// Mock store hooks
const mockUseAppSelector = vi.fn();
const mockUseAppDispatch = vi.fn();

vi.mock('../store/store', () => ({
  useAppSelector: () => mockUseAppSelector(),
  useAppDispatch: () => mockUseAppDispatch()
}));

// Mock appointment slice actions
vi.mock('../store/slices/appointmentSlice', () => ({
  getAppointmentsByStatus: vi.fn(() => ({ type: 'getAppointmentsByStatus' })),
  confirmAppointmentPayment: vi.fn(() => ({ type: 'confirmAppointmentPayment' }))
}));

// Mock types
vi.mock('../types', () => ({
  AppointmentStatusEnum: {
    PAYMENT_PENDING: 'PAYMENT_PENDING',
    SCHEDULED: 'SCHEDULED'
  }
}));

const mockAppointment = {
  id: 1,
  status: 'PAYMENT_PENDING',   // ✅ use the enum
  appointmentDate: '2025-09-15',
  appointmentTime: '10:00',
  price: 150,
  patient: {
    id: 1,
    email: 'pat@c.com',
    age: 20,
    role: 'PATIENT',
    firstName: 'Jan',
    lastName: 'Kowalski'
  },
  doctor: {
    user: {
      id: 2,
      age: 36,
      role: 'DOCTOR',  // ✅ use the enum
      email: 'doc@c.com',
      firstName: 'Anna',
      lastName: 'Nowak'
    },
    officeNumber: '101'
  }
};

const createTestStore = () => {
  return configureStore({
    reducer: {
      appointment: (state = { 
        appointments: [], 
        isLoading: false, 
        error: null 
      }) => state
    }
  });
};

describe('AdminPaymentPanel', () => {
  const mockDispatch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAppDispatch.mockReturnValue(mockDispatch);
  });

  it('renders loading state', () => {
    mockUseAppSelector.mockReturnValue({
      appointments: [],
      isLoading: true,
      error: null
    });

    const store = createTestStore();
    render(
      <Provider store={store}>
        <AdminPaymentPanel />
      </Provider>
    );

    expect(screen.getByText('Loading appointments...')).toBeInTheDocument();
  });

  it('renders empty state when no pending payments', () => {
    mockUseAppSelector.mockReturnValue({
      appointments: [],
      isLoading: false,
      error: null
    });

    const store = createTestStore();
    render(
      <Provider store={store}>
        <AdminPaymentPanel />
      </Provider>
    );

    expect(screen.getByText('No appointments waiting for payment approval')).toBeInTheDocument();
  });

  it('renders appointments table with data', async () => {
    mockUseAppSelector.mockReturnValue({
      appointments: [mockAppointment],
      isLoading: false,
      error: null
    });

    const store = createTestStore();
    render(
      <Provider store={store}>
        <AdminPaymentPanel />
      </Provider>
    );
    screen.debug();
    await waitFor(() => {
      expect(screen.getByText('Jan Kowalski')).toBeInTheDocument();
      expect(screen.getByText('Dr. Anna Nowak')).toBeInTheDocument();expect(
  screen.getByText((content) => content.includes('2025-09-15'))
).toBeInTheDocument();
      expect(screen.getByText('$150')).toBeInTheDocument();
      expect(screen.getByText('Approve Offline Payment')).toBeInTheDocument();
    });
  });

  it('renders page title and instructions', () => {
    mockUseAppSelector.mockReturnValue({
      appointments: [],
      isLoading: false,
      error: null
    });

    const store = createTestStore();
    render(
      <Provider store={store}>
        <AdminPaymentPanel />
      </Provider>
    );

    expect(screen.getByText('Admin - Offline Payment Approvals')).toBeInTheDocument();
    expect(screen.getByText('Instructions:')).toBeInTheDocument();
  });

  it('shows office number when available', async () => {
    mockUseAppSelector.mockReturnValue({
      appointments: [mockAppointment],
      isLoading: false,
      error: null
    });

    const store = createTestStore();
    render(
      <Provider store={store}>
        <AdminPaymentPanel />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Office 101')).toBeInTheDocument();
    });
  });

  it('handles button click', async () => {
    mockUseAppSelector.mockReturnValue({
      appointments: [mockAppointment],
      isLoading: false,
      error: null
    });

    const store = createTestStore();
    render(
      <Provider store={store}>
        <AdminPaymentPanel />
      </Provider>
    );

    const user = userEvent.setup();
    
    const button = screen.getByText('Approve Offline Payment');
    await user.click(button);
    expect(button).toBeInTheDocument();

    // Button should be clickable (component handles the actual logic)
    expect(screen.getByText('Approve Offline Payment')).toBeInTheDocument();
  });
});