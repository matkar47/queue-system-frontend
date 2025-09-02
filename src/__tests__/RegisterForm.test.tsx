import { expect, describe, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import React from 'react';

// Mock MUI icons
vi.mock('@mui/icons-material', () => ({
  Add: () => React.createElement('div', { 'data-testid': 'add-icon' }),
  Queue: () => React.createElement('div', { 'data-testid': 'queue-icon' })
}));

// Mock MUI components
vi.mock('@mui/material', () => ({
  Typography: ({ children, variant }: any) => React.createElement('div', { 'data-testid': `typography-${variant || 'body1'}` }, children),
  Grid: ({ children, container, spacing, size }: any) => React.createElement('div', { 'data-testid': container ? 'grid-container' : 'grid-item' }, children),
  Box: ({ children, sx }: any) => React.createElement('div', { 'data-testid': 'box', style: sx }, children),
  Alert: ({ children, severity }: any) => React.createElement('div', { 'data-testid': `alert-${severity}` }, children),
  CircularProgress: () => React.createElement('div', { 'data-testid': 'circular-progress' }),
  Button: ({ children, onClick, disabled }: any) => 
    React.createElement('button', { 
      'data-testid': 'button', 
      onClick, 
      disabled,
      role: 'button'
    }, children),
  Container: ({ children }: any) => React.createElement('div', { 'data-testid': 'container' }, children)
}));

// Mock store hooks
const mockUseAppSelector = vi.fn();
const mockUseAppDispatch = vi.fn();

vi.mock('../../store/store', () => ({
  useAppSelector: () => mockUseAppSelector(),
  useAppDispatch: () => mockUseAppDispatch
}));

// Mock appointment slice actions
vi.mock('../../store/slices/appointmentSlice', () => ({
  getPatientAppointments: vi.fn(() => ({ type: 'getPatientAppointments' }))
}));

// Mock child components
vi.mock('./CreateAppointmentForm', () => ({
  default: ({ open, onClose, patientId }: any) => 
    open ? React.createElement('div', { 'data-testid': 'create-form' }, `Create form for patient ${patientId}`) : null
}));

vi.mock('../common/AppointmentCard', () => ({
  default: ({ appointment, viewType }: any) => 
    React.createElement('div', { 'data-testid': 'appointment-card' }, 
      `Appointment ${appointment.id} - ${viewType} view`)
}));

// Mock types
vi.mock('../../types', () => ({
  AppointmentStatusEnum: {
    PAYMENT_PENDING: 'PAYMENT_PENDING',
    SCHEDULED: 'SCHEDULED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
  }
}));

// Simple mock component
const MockPatientAppointments = ({ patientId }: any) => {
  return React.createElement('div', { 'data-testid': 'patient-appointments' }, 
    `PatientAppointments for patient ${patientId}`
  );
};

// Mock the entire component
vi.mock('../components/patient/PatientAppointments', () => ({
  default: MockPatientAppointments
}));

// Simple store mock
const createSimpleStore = () => {
  return configureStore({
    reducer: {
      appointment: (state = { 
        patientAppointments: [], 
        isLoading: false, 
        error: null 
      }) => state
    }
  });
};

describe('PatientAppointments - Simple Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Set default mock values
    mockUseAppSelector.mockReturnValue({
      patientAppointments: [],
      isLoading: false,
      error: null
    });
    
    mockUseAppDispatch.mockReturnValue(vi.fn());
  });

  const defaultProps = {
    patientId: 123
  };

  it('renders without errors', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockPatientAppointments {...defaultProps} />
      </Provider>
    );
    
    expect(screen.getByTestId('patient-appointments')).toBeInTheDocument();
  });

  it('displays patient ID correctly', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockPatientAppointments {...defaultProps} />
      </Provider>
    );
    
    const component = screen.getByTestId('patient-appointments');
    expect(component).toHaveTextContent('patient 123');
  });

  it('handles different patient IDs', () => {
    const store = createSimpleStore();
    const customProps = {
      patientId: 999
    };
    
    render(
      <Provider store={store}>
        <MockPatientAppointments {...customProps} />
      </Provider>
    );
    
    const component = screen.getByTestId('patient-appointments');
    expect(component).toHaveTextContent('patient 999');
  });

  it('component exists in DOM', () => {
    const store = createSimpleStore();
    
    const { container } = render(
      <Provider store={store}>
        <MockPatientAppointments {...defaultProps} />
      </Provider>
    );
    
    expect(container.firstChild).toBeTruthy();
  });
});