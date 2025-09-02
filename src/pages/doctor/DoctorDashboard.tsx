import React, { useEffect } from 'react';
import Navbar from '../../components/common/NavBar';
import DoctorQueue from '../../components/doctor/DoctorQueue';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getDoctorByUserId } from '../../store/slices/doctorSlice';
import { Box, CircularProgress, Alert } from '@mui/material';

const DoctorDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { currentDoctor, isLoading, error } = useAppSelector((state) => state.doctor);
  
  useEffect(() => {
    if (user?.id) {
      dispatch(getDoctorByUserId(user.id));
    }
  }, [dispatch, user?.id]);

  if (!user) return null;

  if (isLoading) {
    return (
      <>
        <Navbar />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress size={40} />
        </Box>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <Box sx={{ p: 3 }}>
          <Alert severity="error">
            Error loading doctor data: {error}
          </Alert>
        </Box>
      </>
    );
  }

  if (!currentDoctor) {
    return (
      <>
        <Navbar />
        <Box sx={{ p: 3 }}>
          <Alert severity="warning">
            Doctor profile not found. Please contact administrator.
          </Alert>
        </Box>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <DoctorQueue doctorId={currentDoctor.id} />
    </>
  );
};

export default DoctorDashboard;