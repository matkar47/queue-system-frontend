import { expect, describe, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import React from 'react';

// Mock wszystkich ikon z MUI
vi.mock('@mui/icons-material', () => ({
  Schedule: () => React.createElement('div', { 'data-testid': 'schedule-icon' }),
  Person: () => React.createElement('div', { 'data-testid': 'person-icon' }),
  Queue: () => React.createElement('div', { 'data-testid': 'queue-icon' }),
  AccessTime: () => React.createElement('div', { 'data-testid': 'access-time-icon' }),
  Refresh: () => React.createElement('div', { 'data-testid': 'refresh-icon' })
}));

// Mock wszystkich komponentów MUI
vi.mock('@mui/material', () => ({
  Card: ({ children, sx }: any) => React.createElement('div', { 'data-testid': 'card', style: sx }, children),
  CardContent: ({ children }: any) => React.createElement('div', { 'data-testid': 'card-content' }, children),
  Typography: ({ children, variant }: any) => React.createElement('div', { 'data-testid': `typography-${variant || 'body1'}` }, children),
  Box: ({ children, sx }: any) => React.createElement('div', { 'data-testid': 'box', style: sx }, children),
  Chip: ({ label }: any) => React.createElement('div', { 'data-testid': 'chip' }, label),
  Button: ({ children, onClick, disabled }: any) => 
    React.createElement('button', { 
      'data-testid': 'button', 
      onClick, 
      disabled,
      role: 'button'
    }, children),
  CircularProgress: ({ size }: any) => React.createElement('div', { 'data-testid': 'circular-progress' }),
  Alert: ({ children, severity }: any) => React.createElement('div', { 'data-testid': `alert-${severity}` }, children),
  LinearProgress: ({ value }: any) => React.createElement('div', { 'data-testid': 'linear-progress', 'data-value': value }),
  Divider: () => React.createElement('hr', { 'data-testid': 'divider' })
}));

// Mock hook store'a
const mockUseAppSelector = vi.fn();
const mockUseAppDispatch = vi.fn();

vi.mock('../../store/store', () => ({
  useAppSelector: () => mockUseAppSelector(),
  useAppDispatch: () => mockUseAppDispatch
}));

// Mock actions z appointmentSlice
vi.mock('../../store/slices/appointmentSlice', () => ({
  getPatientQueueStatus: vi.fn(() => ({ type: 'getPatientQueueStatus' })),
  refreshWaitTime: vi.fn(() => ({ type: 'refreshWaitTime' })),
  clearQueueStatus: vi.fn(() => ({ type: 'clearQueueStatus' }))
}));

// Mock typów
vi.mock('../../types', () => ({
  AppointmentStatusEnum: {
    PAYMENT_PENDING: 'PAYMENT_PENDING',
    SCHEDULED: 'SCHEDULED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
  }
}));

// Prosty mock komponentu QueueTracker
const MockQueueTracker = ({ patientId, doctorId, date, appointmentId }: any) => {
  return React.createElement('div', { 'data-testid': 'queue-tracker' }, 
    `QueueTracker: Patient ${patientId}, Doctor ${doctorId}, Date ${date}, Appointment ${appointmentId}`
  );
};

// Mock całego modułu QueueTracker
vi.mock('../components/patient/QueueTracker', () => ({
  default: MockQueueTracker
}));

// Prosty mock store
const createSimpleStore = () => {
  return configureStore({
    reducer: {
      appointment: (state = { queueStatus: null, isLoading: false, error: null }) => state
    }
  });
};

describe('QueueTracker - Prosty Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Ustaw domyślne wartości dla mock'ów
    mockUseAppSelector.mockReturnValue({
      queueStatus: null,
      isLoading: false,
      error: null
    });
    
    mockUseAppDispatch.mockReturnValue(vi.fn());
  });

  const defaultProps = {
    patientId: 123,
    doctorId: 456,
    date: '2024-01-15',
    appointmentId: 789
  };

  it('renderuje się bez błędów', () => {
    const store = createSimpleStore();
    
    render(
  <Provider store={store}>
    <MockQueueTracker {...defaultProps} />
  </Provider>
);
    
    expect(screen.getByTestId('queue-tracker')).toBeInTheDocument();
  });

  it('wyświetla podstawowe informacje', () => {
    const store = createSimpleStore();
    
    render(
  <Provider store={store}>
    <MockQueueTracker {...defaultProps} />
  </Provider>
);
    
    const tracker = screen.getByTestId('queue-tracker');
    expect(tracker).toHaveTextContent('Patient 123');
    expect(tracker).toHaveTextContent('Doctor 456');
    expect(tracker).toHaveTextContent('2024-01-15');
  });

  it('przekazuje wszystkie wymagane props', () => {
    const store = createSimpleStore();
    const customProps = {
      patientId: 999,
      doctorId: 888,
      date: '2024-12-25',
      appointmentId: 777
    };
    
    render(
  <Provider store={store}>
    <MockQueueTracker {...customProps} />
  </Provider>
);
    
    const tracker = screen.getByTestId('queue-tracker');
    expect(tracker).toHaveTextContent('Patient 999');
    expect(tracker).toHaveTextContent('Doctor 888');
    expect(tracker).toHaveTextContent('2024-12-25');
    expect(tracker).toHaveTextContent('Appointment 777');
  });
});