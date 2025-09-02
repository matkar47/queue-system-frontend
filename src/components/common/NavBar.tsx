import React from 'react';
import { LocalHospital, Dashboard } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { logoutUser } from '../../store/slices/authSlice';
import { UserRoleEnum } from '../../types';

const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isLoading } = useAppSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleDashboardClick = () => {
    if (!user) return;
    
    switch (user.role) {
      case UserRoleEnum.PATIENT:
        navigate('/patient/dashboard');
        break;
      case UserRoleEnum.DOCTOR:
        navigate('/doctor/dashboard');
        break;
      case UserRoleEnum.ADMIN:
        navigate('/admin/dashboard');
        break;
      default:
        navigate('/login');
    }
  };

  const getRoleBadgeColor = (role: UserRoleEnum): string => {
    switch (role) {
      case UserRoleEnum.PATIENT:
        return 'bg-blue-100 text-blue-800';
      case UserRoleEnum.DOCTOR:
        return 'bg-green-100 text-green-800';
      case UserRoleEnum.ADMIN:
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleDisplayName = (role: UserRoleEnum): string => {
    switch (role) {
      case UserRoleEnum.PATIENT:
        return 'Patient';
      case UserRoleEnum.DOCTOR:
        return 'Doctor';
      case UserRoleEnum.ADMIN:
        return 'Admin';
      default:
        return 'User';
    }
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <button
              onClick={handleDashboardClick}
              className="flex items-center text-gray-900 hover:text-blue-600 transition-colors duration-200"
            >
              <LocalHospital sx={{ mr: 2 }} />
              <h1 className="text-xl font-semibold">
                Healthcare Portal
              </h1>
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleDashboardClick}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
            >
              <Dashboard sx={{ mr: 1, fontSize: 16 }} />
              Dashboard
            </button>

            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-700">
                {user.firstName} {user.lastName}
              </span>
              
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                {getRoleDisplayName(user.role)}
              </span>
            </div>

            <button
              onClick={handleLogout}
              disabled={isLoading}
              className={`inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500'
              } transition-colors duration-200`}
            >
              {isLoading ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;