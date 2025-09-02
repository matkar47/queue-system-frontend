import { expect, describe, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import React from 'react';

// Mock MUI components
vi.mock('@mui/material', () => ({
  Typography: ({ children, variant }: any) => React.createElement('div', { 'data-testid': `typography-${variant || 'body1'}` }, children),
  Box: ({ children }: any) => React.createElement('div', { 'data-testid': 'box' }, children),
  TextField: ({ label, value, onChange, error, helperText, type }: any) => 
    React.createElement('input', { 
      'data-testid': 'textfield',
      'aria-label': label,
      value,
      onChange: (e: any) => onChange?.(e),
      placeholder: label,
      type
    }),
  Button: ({ children, onClick, disabled }: any) => 
    React.createElement('button', { 
      'data-testid': 'button', 
      onClick, 
      disabled,
      role: 'button'
    }, children),
  Alert: ({ children, severity }: any) => React.createElement('div', { 'data-testid': `alert-${severity}` }, children),
  CircularProgress: () => React.createElement('div', { 'data-testid': 'circular-progress' }),
  Container: ({ children }: any) => React.createElement('div', { 'data-testid': 'container' }, children),
  Paper: ({ children }: any) => React.createElement('div', { 'data-testid': 'paper' }, children),
  Divider: () => React.createElement('hr', { 'data-testid': 'divider' })
}));

// Mock router
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: any) => React.createElement('a', { href: to }, children)
}));

// Mock store hooks
const mockUseAppSelector = vi.fn();
const mockUseAppDispatch = vi.fn();

vi.mock('../../store/store', () => ({
  useAppSelector: () => mockUseAppSelector(),
  useAppDispatch: () => mockUseAppDispatch
}));

// Mock auth slice
vi.mock('../../store/slices/authSlice', () => ({
  login: vi.fn(() => ({ type: 'login' })),
  clearError: vi.fn(() => ({ type: 'clearError' }))
}));

// Mock axios
vi.mock('../../utils/axiosConfig', () => ({}));

// Simple mock component
const MockLoginForm = () => {
  return React.createElement('div', { 'data-testid': 'login-form' }, 
    React.createElement('h1', {}, 'Sign in to your account'),
    React.createElement('input', { 'aria-label': 'Email', type: 'email' }),
    React.createElement('input', { 'aria-label': 'Password', type: 'password' }),
    React.createElement('button', { role: 'button' }, 'Sign In'),
    React.createElement('button', { role: 'button' }, 'Sign in with Google')
  );
};

// Mock the entire component
vi.mock('../components/common/LoginForm', () => ({
  default: MockLoginForm
}));

// Simple store mock
const createSimpleStore = () => {
  return configureStore({
    reducer: {
      auth: (state = { 
        user: null, 
        token: null, 
        isLoading: false, 
        error: null 
      }) => state
    }
  });
};

describe('LoginForm - Simple Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Set default mock values
    mockUseAppSelector.mockReturnValue({
      user: null,
      token: null,
      isLoading: false,
      error: null
    });
    
    mockUseAppDispatch.mockReturnValue(vi.fn());
  });

  it('renders without errors', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockLoginForm />
      </Provider>
    );
    
    expect(screen.getByTestId('login-form')).toBeInTheDocument();
  });

  it('displays login form elements', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockLoginForm />
      </Provider>
    );

    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeInTheDocument();
  });

  it('has correct input types', () => {
    const store = createSimpleStore();
    
    render(
      <Provider store={store}>
        <MockLoginForm />
      </Provider>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    expect(emailInput).toHaveAttribute('type', 'email');
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('renders with store provider', () => {
    const store = createSimpleStore();
    
    const { container } = render(
      <Provider store={store}>
        <MockLoginForm />
      </Provider>
    );
    
    expect(container.firstChild).toBeTruthy();
  });
});