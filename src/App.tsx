import React, {useEffect} from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { store } from './store/store';
import LoginForm from './components/common/LoginForm';
import RegisterForm from './components/common/RegisterForm';
import CompleteProfile from './components/patient/CompleteProfile';
import PrivateRoute from './router/PrivateRoute';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import PatientReferrals from './pages/patient/PatientReferralsPage';
import OAuth2RedirectHandler from './components/common/OAuthRedirectHandler';
import { UserRoleEnum } from './types';
import { useAppDispatch, useAppSelector } from './store/store';
import { setTokenAndUserFromStorage } from './store/slices/authSlice';

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
      dispatch(
        setTokenAndUserFromStorage({
          token,
          user: JSON.parse(user),
        })
      );
    }
  }, [dispatch]);

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />

            <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler />} />

            <Route path="/complete-profile" element={<CompleteProfile />} />

            <Route
              path="/patient/dashboard"
              element={
                <PrivateRoute requiredRole={UserRoleEnum.PATIENT}>
                  <PatientDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/patient/referrals"
              element={
                <PrivateRoute requiredRole={UserRoleEnum.PATIENT}>
                  <PatientReferrals />
                </PrivateRoute>
              }
            />

            <Route
              path="/doctor/dashboard"
              element={
                <PrivateRoute requiredRole={UserRoleEnum.DOCTOR}>
                  <DoctorDashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute requiredRole={UserRoleEnum.ADMIN}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  );
};

export default App;
