import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch } from '../../store/store';
import { setTokenAndUserFromStorage } from '../../store/slices/authSlice';
import axios from '../../utils/axiosConfig';
import { UserRoleEnum } from '../../types';

const CompleteProfile: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  
  const [age, setAge] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [pesel, setPesel] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [user, setUser] = useState<any>(null);
  const [validationErrors, setValidationErrors] = useState<{
    age?: string;
    lastName?: string;
    pesel?: string;
  }>({});

  useEffect(() => {
    const token = searchParams.get('token');
    const userParam = searchParams.get('user');
    
    if (!token) {
      navigate('/login');
      return;
    }
    
    localStorage.setItem('token', token);
    
    if (userParam) {
      try {
        const userData = JSON.parse(decodeURIComponent(userParam));
        setUser(userData);
        if (userData.lastName && userData.lastName !== 'TBD') {
          setLastName(userData.lastName);
        }
        if (userData.age && userData.age > 0) {
          setAge(userData.age.toString());
        }
        if (userData.pesel && userData.pesel !== 'TBD') {
          setPesel(userData.pesel);
        }
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }
  }, [searchParams, navigate]);

  const getDashboardUrl = (role: UserRoleEnum): string => {
    switch (role) {
      case UserRoleEnum.PATIENT:
        return '/patient/dashboard';
      case UserRoleEnum.DOCTOR:
        return '/doctor/dashboard';
      case UserRoleEnum.ADMIN:
        return '/admin/dashboard';
      default:
        return '/patient/dashboard';
    }
  };

  const validatePesel = (pesel: string): boolean => {
    const peselRegex = /^\d{11}$/;
    return peselRegex.test(pesel);
  };

  const validateForm = (): boolean => {
    const errors: typeof validationErrors = {};

    if (!age || parseInt(age) <= 0 || parseInt(age) > 150) {
      errors.age = 'Please enter a valid age between 1 and 150';
    }

    if (!lastName.trim()) {
      errors.lastName = 'Please enter your last name';
    } else if (lastName.trim().length < 2) {
      errors.lastName = 'Last name must be at least 2 characters';
    }

    if (!pesel.trim()) {
      errors.pesel = 'Please enter your PESEL number';
    } else if (!validatePesel(pesel.trim())) {
      errors.pesel = 'PESEL must be exactly 11 digits';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!user?.email) {
      setError('User information missing. Please try logging in again.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/complete-profile', {
        email: user.email,
        age: parseInt(age),
        lastName: lastName.trim(),
        pesel: pesel.trim()
      });

      const { token, user: updatedUser } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      dispatch(setTokenAndUserFromStorage({ token, user: updatedUser }));
      
      const dashboardUrl = getDashboardUrl(updatedUser.role);
      navigate(dashboardUrl, { replace: true });

    } catch (error: any) {
      console.error('Profile completion failed:', error);
      setError(error.response?.data?.message || 'Failed to complete profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    if (validationErrors[field as keyof typeof validationErrors]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Complete Your Profile
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Welcome, {user.firstName}! Please complete your profile information.
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                Last Name *
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  handleFieldChange('lastName', e.target.value);
                }}
                className={`mt-1 block w-full px-3 py-2 border ${
                  validationErrors.lastName ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                placeholder="Enter your last name"
              />
              {validationErrors.lastName && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.lastName}</p>
              )}
            </div>

            <div>
              <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                Age *
              </label>
              <input
                id="age"
                name="age"
                type="number"
                min="1"
                max="150"
                required
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  handleFieldChange('age', e.target.value);
                }}
                className={`mt-1 block w-full px-3 py-2 border ${
                  validationErrors.age ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                placeholder="Enter your age"
              />
              {validationErrors.age && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.age}</p>
              )}
            </div>

            <div>
              <label htmlFor="pesel" className="block text-sm font-medium text-gray-700">
                PESEL *
              </label>
              <input
                id="pesel"
                name="pesel"
                type="text"
                maxLength={11}
                required
                value={pesel}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setPesel(value);
                  handleFieldChange('pesel', value);
                }}
                className={`mt-1 block w-full px-3 py-2 border ${
                  validationErrors.pesel ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                placeholder="Enter your 11-digit PESEL number"
              />
              {validationErrors.pesel && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.pesel}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                isLoading
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
              }`}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Completing Profile...
                </>
              ) : (
                'Complete Profile'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;