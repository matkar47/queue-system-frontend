import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Grid, 
  Box, 
  Alert,
  CircularProgress,
  Button,
  Container
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getPatientAppointments } from '../../store/slices/appointmentSlice';
import CreateAppointmentForm from './CreateAppointmentForm';
import AppointmentCard from '../common/AppointmentCard';

interface PatientAppointmentsProps {
  patientId: number;
}

const PatientAppointments: React.FC<PatientAppointmentsProps> = ({ patientId }) => {
  const dispatch = useAppDispatch();
  const { patientAppointments, isLoading, error } = useAppSelector((state) => state.appointment);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);

  useEffect(() => {
    dispatch(getPatientAppointments(patientId));
  }, [dispatch, patientId]);

  const handleCreateAppointment = () => {
    setIsCreateFormOpen(true);
  };

  const handleCloseCreateForm = () => {
    setIsCreateFormOpen(false);
    dispatch(getPatientAppointments(patientId));
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Error loading appointments: {error}
      </Alert>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        {/* Header with button */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}>
          <Typography variant="h4" gutterBottom sx={{ m: 0 }}>
            My appointments
          </Typography>
          
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<AddIcon />}
            onClick={handleCreateAppointment}
            sx={{ 
              borderRadius: 2,
              px: 3,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 600
            }}
          >
            Schedule new appointment
          </Button>
        </Box>
        
        {patientAppointments.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Alert severity="info" sx={{ mb: 3, maxWidth: 500, mx: 'auto' }}>
              You don't have any appointments yet.
            </Alert>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {patientAppointments.map((appointment) => (
              <AppointmentCard 
                key={appointment.id} 
                appointment={appointment} 
                viewType="patient"
              />
            ))}
          </Grid>
        )}
      </Box>
      <CreateAppointmentForm
        open={isCreateFormOpen}
        onClose={handleCloseCreateForm}
        patientId={patientId}
      />
    </Container>
  );
};

export default PatientAppointments;
