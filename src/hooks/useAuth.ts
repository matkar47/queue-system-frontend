import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { setTokenAndUserFromStorage, clearAuth, validateToken } from '../store/slices/authSlice';
import { authService } from '../services/authService';
import { isTokenExpired } from '../utils/axiosConfig';
import React from 'react';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { token, user, isLoading, error } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const initializeAuth = async () => {
      const { token: storedToken, user: storedUser } = authService.getAuthData();

      if (storedToken && storedUser) {
        if (isTokenExpired(storedToken)) {
          dispatch(clearAuth());
          return;
        }

        dispatch(setTokenAndUserFromStorage({ token: storedToken, user: storedUser }));

        try {
          await dispatch(validateToken()).unwrap();
        } catch (error) {
          dispatch(clearAuth());
        }
      }
    };

    initializeAuth();
  }, [dispatch]);

  return {
    token,
    user,
    isLoading,
    error,
    isAuthenticated: !!token && !!user,
    isPatient: user?.role === 'PATIENT',
    isDoctor: user?.role === 'DOCTOR',
    isAdmin: user?.role === 'ADMIN',
  };
};

export const useRoleAccess = () => {
  const { user } = useAuth();

  const hasRole = (role: string) => user?.role === role;
  const hasAnyRole = (roles: string[]) => user ? roles.includes(user.role) : false;
  const canAccess = (allowedRoles: string[]) => user ? allowedRoles.includes(user.role) : false;

  return {
    hasRole,
    hasAnyRole,
    canAccess,
    isPatient: hasRole('PATIENT'),
    isDoctor: hasRole('DOCTOR'),
    isAdmin: hasRole('ADMIN'),
    isDoctorOrAdmin: hasAnyRole(['DOCTOR', 'ADMIN']),
  };
};
