import React from 'react';
import { Box, Button, Typography, Container } from '@mui/material';
import { LocalHospital, CalendarToday } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/NavBar';
import PatientAppointments from '../../components/patient/PatientAppointments';
import { useAppSelector } from '../../store/store';

const PatientDashboard: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="lg">
        <Box sx={{ py: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            mb: 3,
            flexWrap: 'wrap',
            gap: 2
          }}>
            <Typography variant="h4">
              Patient Dashboard
            </Typography>
            
            <Button
              variant="outlined"
              startIcon={<LocalHospital />}
              onClick={() => navigate('/patient/referrals')}
              sx={{ minWidth: '140px' }}
            >
              My Referrals
            </Button>
          </Box>

          <PatientAppointments patientId={user.id} />
        </Box>
      </Container>
    </>
  );
};

export default PatientDashboard;