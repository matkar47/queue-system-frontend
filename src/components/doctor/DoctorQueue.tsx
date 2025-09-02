import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Container,
  TextField,
} from '@mui/material';
import {
  PlayArrow,
  CheckCircle,
  Refresh,
  LocalHospital,
  Cancel,
  Assignment
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/store';
import {
  getDoctorQueue,
  getCurrentQueueNumber,
  advanceQueue,
  updateAppointmentStatus,
} from '../../store/slices/appointmentSlice';
import { AppointmentStatusEnum, AppointmentDTO } from '../../types';
import AppointmentCard from '../common/AppointmentCard';
import QueueOverview from './QueueOverview';
import ReferralForm from './ReferralForm';

interface DoctorQueueProps {
  doctorId: number;
}

const DoctorQueue: React.FC<DoctorQueueProps> = ({ doctorId }) => {
  const dispatch = useAppDispatch();
  const { queueAppointments, currentQueueNumber, isLoading, error } = useAppSelector(
    (state) => state.appointment
  );
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: 'complete' | 'cancel' | 'call_next';
    appointment?: AppointmentDTO;
  }>({ open: false, type: 'complete' });

  const [showReferralForm, setShowReferralForm] = useState(false);
  const [showReferralDisplay, setShowReferralDisplay] = useState(false);
  const [createdReferralCode, setCreatedReferralCode] = useState<string>('');

  useEffect(() => {
    const fetchData = () => {
      dispatch(getDoctorQueue({ doctorId, date: selectedDate }));
      dispatch(getCurrentQueueNumber({ doctorId, date: selectedDate }));
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);

    return () => clearInterval(interval);
  }, [dispatch, doctorId, selectedDate]);

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
  };

  const handleRefresh = () => {
    dispatch(getDoctorQueue({ doctorId, date: selectedDate }));
    dispatch(getCurrentQueueNumber({ doctorId, date: selectedDate }));
  };

  const handleCompleteAppointment = async (appointment: AppointmentDTO) => {
    try {
      await dispatch(updateAppointmentStatus({
        id: appointment.id,
        statusData: { status: AppointmentStatusEnum.COMPLETED }
      })).unwrap();
      
      handleRefresh();
      setConfirmDialog({ open: false, type: 'complete' });
    } catch (error) {
      console.error('Failed to complete appointment:', error);
    }
  };

  const handleCancelAppointment = async (appointment: AppointmentDTO) => {
    try {
      await dispatch(updateAppointmentStatus({
        id: appointment.id,
        statusData: { status: AppointmentStatusEnum.CANCELLED }
      })).unwrap();
      
      handleRefresh();
      setConfirmDialog({ open: false, type: 'cancel' });
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
    }
  };

  const handleCallNextPatient = async () => {
    try {
      await dispatch(advanceQueue({ doctorId, date: selectedDate })).unwrap();
      
      setTimeout(() => {
        handleRefresh();
      }, 1000);
      
      setConfirmDialog({ open: false, type: 'call_next' });
    } catch (error) {
      console.error('Failed to call next patient:', error);
    }
  };

  const handleCreateReferral = () => {
    setShowReferralForm(true);
  };

  const handleReferralSuccess = (referralCode: string) => {
    setCreatedReferralCode(referralCode);
    setShowReferralForm(false);
    setShowReferralDisplay(true);
  };

  const handleCloseReferralForm = () => {
    setShowReferralForm(false);
  };

  const openConfirmDialog = (type: 'complete' | 'cancel' | 'call_next', appointment?: AppointmentDTO) => {
    setConfirmDialog({ open: true, type, appointment });
  };

  const closeConfirmDialog = () => {
    setConfirmDialog({ open: false, type: 'complete' });
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const currentAppointment = queueAppointments.find(
    apt => apt.status === AppointmentStatusEnum.IN_PROGRESS
  );

  const nextAppointments = queueAppointments.filter(
    apt => apt.status === AppointmentStatusEnum.SCHEDULED
  ).sort((a, b) => (a.queueNumber || 0) - (b.queueNumber || 0));

  const completedAppointments = queueAppointments.filter(
    apt => apt.status === AppointmentStatusEnum.COMPLETED
  );

  const cancelledAppointments = queueAppointments.filter(
    apt => apt.status === AppointmentStatusEnum.CANCELLED
  );

  if (isLoading && queueAppointments.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={40} />
        <Typography sx={{ ml: 2 }}>Loading queue...</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        {/* Header */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}>
          <Typography variant="h4" gutterBottom sx={{ m: 0 }}>
            Doctor dashboard
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              type="date"
              label="Select Date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
            
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              disabled={isLoading}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Error: {error}
          </Alert>
        )}

        {/* Queue Overview */}
        <QueueOverview appointments={queueAppointments} currentQueueNumber={currentQueueNumber} />

        {/* Current Appointment */}
        {currentAppointment && (
          <Card sx={{ mb: 3, border: '2px solid', borderColor: 'warning.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" color="warning.main">
                  Current Appointment
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<Assignment />}
                    onClick={handleCreateReferral}
                    size="small"
                  >
                    Create Referral
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircle />}
                    onClick={() => openConfirmDialog('complete', currentAppointment)}
                    size="small"
                  >
                    Complete
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Cancel />}
                    onClick={() => openConfirmDialog('cancel', currentAppointment)}
                    size="small"
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
              <AppointmentCard appointment={currentAppointment} viewType="doctor" />
            </CardContent>
          </Card>
        )}

        {/* Call Next Patient Action */}
        {nextAppointments.length > 0 && (
          <Card sx={{ mb: 3, bgcolor: 'info.50', border: '1px solid', borderColor: 'info.200' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="h6" gutterBottom>
                    {currentAppointment 
                      ? 'Call Next Patient' 
                      : (nextAppointments.length > 0 ? 'Call Next Patient' : 'Start Queue')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {currentAppointment 
                      ? 'Complete current appointment and call the next patient' 
                      : 'Start seeing the first patient in the queue'
                    }
                  </Typography>
                  {nextAppointments[0] && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>Next patient:</Typography>
                      <Typography variant="body2">
                        #{nextAppointments[0].queueNumber} - {nextAppointments[0].patient.firstName} {nextAppointments[0].patient.lastName}
                        {' at '}{formatTime(nextAppointments[0].appointmentTime)}
                      </Typography>
                    </Box>
                  )}
                </Box>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<PlayArrow />}
                  onClick={() => openConfirmDialog('call_next')}
                  disabled={isLoading}
                  sx={{ minWidth: '140px' }}
                >
                  {currentAppointment 
                    ? 'Call Next' : (nextAppointments.length > 0 ? 'Call Next' : 'Start Queue')}
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Waiting Queue */}
        {nextAppointments.length > 0 && (
          <>
            <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 2 }}>
              Waiting Queue ({nextAppointments.length})
            </Typography>
            <Grid container spacing={3}>
              {nextAppointments.map((appointment) => (
                <AppointmentCard 
                  key={appointment.id}
                  appointment={appointment} 
                  viewType="doctor"
                  onCancel={() => openConfirmDialog('cancel', appointment)}
                  showCancel
                />
              ))}
            </Grid>
          </>
        )}

        {/* Completed Appointments */}
        {completedAppointments.length > 0 && (
          <>
            <Divider sx={{ my: 4 }} />
            <Typography variant="h5" gutterBottom sx={{ color: 'text.secondary' }}>
              Completed Today ({completedAppointments.length})
            </Typography>
            <Grid container spacing={3}>
              {completedAppointments
                .sort((a, b) => (a.queueNumber || 0) - (b.queueNumber || 0))
                .map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment} 
                    viewType="doctor"
                  />
                ))}
            </Grid>
          </>
        )}

        {/* Cancelled Appointments */}
        {cancelledAppointments.length > 0 && (
          <>
            <Divider sx={{ my: 4 }} />
            <Typography variant="h5" gutterBottom sx={{ color: 'error.main' }}>
              Cancelled Today ({cancelledAppointments.length})
            </Typography>
            <Grid container spacing={3}>
              {cancelledAppointments
                .sort((a, b) => (a.queueNumber || 0) - (b.queueNumber || 0))
                .map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment} 
                    viewType="doctor"
                  />
                ))}
            </Grid>
          </>
        )}

        {queueAppointments.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <LocalHospital sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No appointments scheduled for {new Date(selectedDate).toLocaleDateString()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your queue is empty for the selected date.
            </Typography>
          </Box>
        )}
      </Box>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onClose={closeConfirmDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {confirmDialog.type === 'complete' && 'Complete Appointment'}
          {confirmDialog.type === 'cancel' && 'Cancel Appointment'}
          {confirmDialog.type === 'call_next' && (currentAppointment ? 'Call Next Patient' : 'Start Queue')}
        </DialogTitle>
        
        <DialogContent>
          {confirmDialog.type === 'complete' && (
            <Typography>
              Are you sure you want to complete the appointment with {confirmDialog.appointment?.patient.firstName} {confirmDialog.appointment?.patient.lastName}?
            </Typography>
          )}
          
          {confirmDialog.type === 'cancel' && (
            <Box>
              <Typography gutterBottom>
                Are you sure you want to cancel the appointment with {confirmDialog.appointment?.patient.firstName} {confirmDialog.appointment?.patient.lastName}?
              </Typography>
              <Alert severity="warning" sx={{ mt: 2 }}>
                This action cannot be undone. The patient will need to book a new appointment.
              </Alert>
            </Box>
          )}
          
          {confirmDialog.type === 'call_next' && (
            <Box>
              <Typography gutterBottom>
                This will:
              </Typography>
              <Typography component="ul" sx={{ pl: 2 }}>
                {currentAppointment && <li>Complete the current appointment</li>}
                <li>Advance the queue to the next number</li>
                <li>Automatically start the next scheduled appointment</li>
                <li>Update wait time predictions for remaining patients</li>
              </Typography>
              {nextAppointments[0] && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Next patient: {nextAppointments[0].patient.firstName} {nextAppointments[0].patient.lastName} 
                  (#{nextAppointments[0].queueNumber})
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={closeConfirmDialog}>
            Cancel
          </Button>
          <Button 
            onClick={() => {
              if (confirmDialog.type === 'complete' && confirmDialog.appointment) {
                handleCompleteAppointment(confirmDialog.appointment);
              } else if (confirmDialog.type === 'cancel' && confirmDialog.appointment) {
                handleCancelAppointment(confirmDialog.appointment);
              } else if (confirmDialog.type === 'call_next') {
                handleCallNextPatient();
              }
            }}
            variant="contained"
            color={confirmDialog.type === 'cancel' ? 'error' : 'primary'}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={20} /> : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Referral Form Dialog - THIS WAS MISSING! */}
      {currentAppointment && (
        <ReferralForm
          open={showReferralForm}
          onClose={handleCloseReferralForm}
          appointment={currentAppointment}
          doctorId={doctorId}
          onSuccess={handleReferralSuccess}
        />
      )}

      {/* Referral Success Dialog */}
      <Dialog open={showReferralDisplay} onClose={() => setShowReferralDisplay(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <Assignment color="success" />
            Referral Created Successfully
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Alert severity="success" sx={{ mb: 2 }}>
            E-Referral has been created and is now available in the patient's account.
          </Alert>
          
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h6" gutterBottom>
              Reference Number
            </Typography>
            <Typography variant="h4" color="primary" fontWeight="bold" sx={{ mb: 2 }}>
              {createdReferralCode}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              The patient can view and print this referral from their account.
            </Typography>
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setShowReferralDisplay(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DoctorQueue;