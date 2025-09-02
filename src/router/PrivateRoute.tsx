import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../store/store';
import { UserRoleEnum } from '../types';

interface PrivateRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRoleEnum;
  allowedRoles?: UserRoleEnum[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ 
  children, 
  requiredRole, 
  allowedRoles 
}) => {
  const { token, user } = useAppSelector((state) => state.auth);
  
  const isAuthenticated = !!token && !!user;
  const hasRequiredRole = requiredRole ? user?.role === requiredRole : true;
  const hasAllowedRole = allowedRoles ? allowedRoles.includes(user?.role as UserRoleEnum) : true;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!hasRequiredRole || !hasAllowedRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;