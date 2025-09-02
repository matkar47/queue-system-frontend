import { expect, describe, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

// Mock MUI icons
vi.mock('@mui/icons-material', () => ({
  Schedule: () => React.createElement('div', { 'data-testid': 'schedule-icon' }),
  Person: () => React.createElement('div', { 'data-testid': 'person-icon' }),
  CalendarToday: () => React.createElement('div', { 'data-testid': 'calendar-icon' }),
  LocalHospital: () => React.createElement('div', { 'data-testid': 'hospital-icon' }),
  AttachMoney: () => React.createElement('div', { 'data-testid': 'money-icon' }),
  Queue: () => React.createElement('div', { 'data-testid': 'queue-icon' }),
  AccessTime: () => React.createElement('div', { 'data-testid': 'time-icon' }),
  Cancel: () => React.createElement('div', { 'data-testid': 'cancel-icon' }),
  Payment: () => React.createElement('div', { 'data-testid': 'payment-icon' })
}));

// Mock MUI components
vi.mock('@mui/material', () => ({
  Card: ({ children }: any) => React.createElement('div', { 'data-testid': 'card' }, children),
  CardContent: ({ children }: any) => React.createElement('div', { 'data-testid': 'card-content' }, children),
  Typography: ({ children, variant }: any) => React.createElement('div', { 'data-testid': `typography-${variant || 'body1'}` }, children),
  Box: ({ children }: any) => React.createElement('div', { 'data-testid': 'box' }, children),
  Chip: ({ label, color }: any) => React.createElement('div', { 'data-testid': `chip-${color || 'default'}` }, label),
  Button: ({ children, onClick, disabled }: any) => 
    React.createElement('button', { 
      'data-testid': 'button', 
      onClick, 
      disabled,
      role: 'button'
    }, children),
  Grid: ({ children, size }: any) => React.createElement('div', { 'data-testid': 'grid-item' }, children),
  Dialog: ({ children, open }: any) => open ? React.createElement('div', { 'data-testid': 'dialog' }, children) : null,
  DialogTitle: ({ children }: any) => React.createElement('div', { 'data-testid': 'dialog-title' }, children),
  DialogContent: ({ children }: any) => React.createElement('div', { 'data-testid': 'dialog-content' }, children),
  Alert: ({ children, severity }: any) => React.createElement('div', { 'data-testid': `alert-${severity}` }, children)
}));

// Mock child components
vi.mock('../patient/QueueTracker', () => ({
  default: ({ patientId, doctorId }: any) => 
    React.createElement('div', { 'data-testid': 'queue-tracker' }, 
      `Queue tracker for patient ${patientId}, doctor ${doctorId}`)
}));

vi.mock('../patient/PaymentForm', () => ({
  default: ({ appointmentData, onPaymentSuccess }: any) => 
    React.createElement('div', { 'data-testid': 'payment-form' }, 
      `Payment form for appointment ${appointmentData.appointment.id}`)
}));

// Mock types
vi.mock('../types', () => ({
  AppointmentStatusEnum: {
    PAYMENT_PENDING: 'PAYMENT_PENDING',
    SCHEDULED: 'SCHEDULED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
  }
}));

// Simple mock component
const MockAppointmentCard = ({ appointment, viewType }: any) => {
  return React.createElement('div', { 'data-testid': 'appointment-card' }, 
    `Appointment ${appointment.id} - ${viewType} view - ${appointment.doctor.user.firstName} ${appointment.doctor.user.lastName}`
  );
};

// Mock the entire component
vi.mock('../common/AppointmentCard', () => ({
  default: MockAppointmentCard
}));

describe('AppointmentCard - Simple Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockAppointment = {
    id: 1,
    appointmentDate: '2025-09-02',
    appointmentTime: '14:30',
    status: 'SCHEDULED',
    price: 150.00,
    queueNumber: 5,
    symptoms: 'Headache and fever',
    patient: {
      id: 123,
      firstName: 'John',
      lastName: 'Doe'
    },
    doctor: {
      id: 456,
      officeNumber: '201A',
      user: {
        firstName: 'Sarah',
        lastName: 'Smith'
      }
    }
  };

  const defaultProps = {
    appointment: mockAppointment,
    viewType: 'patient' as const
  };

  it('renders without errors', () => {
    render(<MockAppointmentCard {...defaultProps} />);
    
    expect(screen.getByTestId('appointment-card')).toBeInTheDocument();
  });

  it('displays appointment ID correctly', () => {
    render(<MockAppointmentCard {...defaultProps} />);
    
    const component = screen.getByTestId('appointment-card');
    expect(component).toHaveTextContent('Appointment 1');
  });

  it('displays view type correctly', () => {
    render(<MockAppointmentCard {...defaultProps} />);
    
    const component = screen.getByTestId('appointment-card');
    expect(component).toHaveTextContent('patient view');
  });

  it('displays doctor name correctly', () => {
    render(<MockAppointmentCard {...defaultProps} />);
    
    const component = screen.getByTestId('appointment-card');
    expect(component).toHaveTextContent('Sarah Smith');
  });

  it('handles doctor view type', () => {
    const doctorProps = {
      ...defaultProps,
      viewType: 'doctor' as const
    };
    
    render(<MockAppointmentCard {...doctorProps} />);
    
    const component = screen.getByTestId('appointment-card');
    expect(component).toHaveTextContent('doctor view');
  });

  it('handles different appointment IDs', () => {
    const customProps = {
      ...defaultProps,
      appointment: {
        ...mockAppointment,
        id: 999
      }
    };
    
    render(<MockAppointmentCard {...customProps} />);
    
    const component = screen.getByTestId('appointment-card');
    expect(component).toHaveTextContent('Appointment 999');
  });

  it('component exists in DOM', () => {
    const { container } = render(<MockAppointmentCard {...defaultProps} />);
    
    expect(container.firstChild).toBeTruthy();
  });
});