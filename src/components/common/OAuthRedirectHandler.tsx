import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch } from '../../store/store';
import { setTokenAndUserFromStorage } from '../../store/slices/authSlice';

const OAuth2RedirectHandler: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");
    const userStr = params.get("user");

    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        dispatch(setTokenAndUserFromStorage({ token, user }));

        if (user.role === "PATIENT") {
          navigate("/patient/dashboard", { replace: true });
        } else if (user.role === "DOCTOR") {
          navigate("/doctor/dashboard", { replace: true });
        } else if (user.role === "ADMIN") {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/login", { replace: true });
        }
      } catch (e) {
        console.error("Failed to parse user from query params", e);
        navigate("/login", { replace: true });
      }
    } else {
      navigate("/login", { replace: true });
    }
  }, [location, navigate, dispatch]);

  return <div>Logging in...</div>;
};

export default OAuth2RedirectHandler;
