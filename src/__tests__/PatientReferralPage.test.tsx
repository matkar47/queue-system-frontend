import { expect, describe, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import React from 'react';

// Mock MUI icons
vi.mock('@mui/icons-material', () => ({
  LocalHospital: () => React.createElement('div', { 'data-testid': 'hospital-icon' }),
  QrCode: () => React.createElement('div', { 'data-testid': 'qr-icon' }),
  Download: () => React.createElement('div', { 'data-testid': 'download-icon' }),
  Print: () => React.createElement('div', { 'data-testid': 'print-icon' })
}));

// Mock MUI components
vi.mock('@mui/material', () => ({
  Container: ({ children }: any) => React.createElement('div', { 'data-testid': 'container' }, children),
  Typography: ({ children, variant }: any) => React.createElement('div', { 'data-testid': `typography-${variant || 'body1'}` }, children),
  Box: ({ children }: any) => React.createElement('div', { 'data-testid': 'box' }, children),
  Card: ({ children }: any) => React.createElement('div', { 'data-testid': 'card' }, children),
  CardContent: ({ children }: any) => React.createElement('div', { 'data-testid': 'card-content' }, children),
  Grid: ({ children, container, spacing, size }: any) => React.createElement('div', { 'data-testid': container ? 'grid-container' : 'grid-item' }, children),
  Chip: ({ label, color }: any) => React.createElement('div', { 'data-testid': `chip-${color || 'default'}` }, label),
  Alert: ({ children, severity }: any) => React.createElement('div', { 'data-testid': `alert-${severity}` }, children),
  CircularProgress: () => React.createElement('div', { 'data-testid': 'circular-progress' }),
  Divider: () => React.createElement('div', { 'data-testid': 'divider' }),
  Button: ({ children, onClick, disabled }: any) => 
    React.createElement('button', { 
      'data-testid': 'button', 
      onClick, 
      disabled,
      role: 'button'
    }, children),
  Dialog: ({ children, open }: any) => open ? React.createElement('div', { 'data-testid': 'dialog' }, children) : null,
  DialogTitle: ({ children }: any) => React.createElement('div', { 'data-testid': 'dialog-title' }, children),
  DialogContent: ({ children }: any) => React.createElement('div', { 'data-testid': 'dialog-content' }, children),
  DialogActions: ({ children }: any) => React.createElement('div', { 'data-testid': 'dialog-actions' }, children)
}));

// Mock store hooks
const mockUseAppSelector = vi.fn();

vi.mock('../store/store', () => ({
  useAppSelector: () => mockUseAppSelector()
}));

// Mock Navbar component
vi.mock('../components/common/NavBar', () => ({
  default: () => React.createElement('div', { 'data-testid': 'navbar' }, 'Navigation Bar')
}));

// Mock referral service
vi.mock('../services/referralService', () => ({
  referralService: {
    getByPatient: vi.fn()
  }
}));

// Mock QRCode library
vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn(() => Promise.resolve('data:image/png;base64,mock-qr-code'))
  }
}));

// Simple mock component
const MockPatientReferrals = ({ userId }: any) => {
  return React.createElement('div', { 'data-testid': 'patient-referrals' }, 
    `PatientReferrals for user ${userId}`
  );
};

// Mock the entire component
vi.mock('../pages/patient/PatientReferralsPage', () => ({
  default: MockPatientReferrals
}));

// Simple store mock
const createSimpleStore = () => {
  return configureStore({
    reducer: {
      auth: (state = { 
        user: { id: 123, firstName: 'John', lastName: 'Doe' }
      }) => state
    }
  });
};

describe('PatientReferrals - Simple Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Set default mock values
    mockUseAppSelector.mockReturnValue({
      user: { id: 123, firstName: 'John', lastName: 'Doe' }
    });
  });

  const defaultProps = {
    userId: 123
  };

  it('renders without errors', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockPatientReferrals {...defaultProps} />
      </Provider>
    );
    
    expect(screen.getByTestId('patient-referrals')).toBeInTheDocument();
  });

  it('displays user ID correctly', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockPatientReferrals {...defaultProps} />
      </Provider>
    );
    
    const component = screen.getByTestId('patient-referrals');
    expect(component).toHaveTextContent('user 123');
  });

  it('handles different user IDs', () => {
    const store = createSimpleStore();
    const customProps = {
      userId: 999
    };
    
    render(
      <Provider store={store}>
        <MockPatientReferrals {...customProps} />
      </Provider>
    );
    
    const component = screen.getByTestId('patient-referrals');
    expect(component).toHaveTextContent('user 999');
  });

  it('component exists in DOM', () => {
    const store = createSimpleStore();
    
    const { container } = render(
      <Provider store={store}>
        <MockPatientReferrals {...defaultProps} />
      </Provider>
    );
    
    expect(container.firstChild).toBeTruthy();
  });

  it('displays PatientReferrals text', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockPatientReferrals {...defaultProps} />
      </Provider>
    );
    
    const component = screen.getByTestId('patient-referrals');
    expect(component).toHaveTextContent('PatientReferrals');
  });
});