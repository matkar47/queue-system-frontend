import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  Alert
} from '@mui/material';
import {
  Schedule,
  Person,
  CalendarToday,
  LocalHospital,
  AttachMoney,
  Queue,
  Cancel,
  Payment
} from '@mui/icons-material';
import { AppointmentStatusEnum, AppointmentDTO } from '../../types';
import QueueTracker from '../patient/QueueTracker';
import PaymentForm from '../patient/PaymentForm';

interface AppointmentCardProps {
  appointment: AppointmentDTO;
  viewType: 'doctor' | 'patient';
  onCancel?: () => void;
  showCancel?: boolean;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ 
  appointment, 
  viewType,
  onCancel,
  showCancel = false
}) => {
  const [showPayment, setShowPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'long' });
    const year = date.getFullYear();
    
    return `${weekday}, ${day} ${month} ${year}`;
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

  const formatWaitTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m`;
    } else {
      return `${seconds}s`;
    }
  };

  const getStatusColor = (status: AppointmentStatusEnum): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
    switch (status) {
      case AppointmentStatusEnum.PAYMENT_PENDING:
        return 'warning';
      case AppointmentStatusEnum.SCHEDULED:
        return 'info';
      case AppointmentStatusEnum.IN_PROGRESS:
        return 'warning';
      case AppointmentStatusEnum.COMPLETED:
        return 'success';
      case AppointmentStatusEnum.CANCELLED:
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: AppointmentStatusEnum): string => {
    switch (status) {
      case AppointmentStatusEnum.PAYMENT_PENDING:
        return 'Payment Required';
      case AppointmentStatusEnum.SCHEDULED:
        return viewType === 'doctor' ? 'Waiting' : 'Scheduled';
      case AppointmentStatusEnum.IN_PROGRESS:
        return 'In Progress';
      case AppointmentStatusEnum.COMPLETED:
        return 'Completed';
      case AppointmentStatusEnum.CANCELLED:
        return 'Cancelled';
      default:
        return status;
    }
  };

  const isUpcoming = appointment.status === AppointmentStatusEnum.SCHEDULED && 
                   new Date(appointment.appointmentDate) >= new Date();

  const isPendingPayment = appointment.status === AppointmentStatusEnum.PAYMENT_PENDING;

  const showQueueTracker = viewType === 'patient' && 
    appointment.status === AppointmentStatusEnum.SCHEDULED && 
    appointment.queueNumber && 
    new Date(appointment.appointmentDate).toDateString() === new Date().toDateString();

  const mockPaymentData = {
    appointment,
    estimatedWaitTime: appointment.predictedWaitSeconds ? formatWaitTime(appointment.predictedWaitSeconds) : "15 minutes",
    waitTimeMinutes: appointment.predictedWaitSeconds ? appointment.predictedWaitSeconds / 60 : 15,
    waitTimePredicted: !!appointment.predictedWaitSeconds,
    paymentClientSecret: "test_client_secret",
    paymentId: 1,
    paymentAmount: appointment.price?.toString() || "100.00",
    paymentRequired: true
  };

  const handlePaymentSuccess = () => {
    setPaymentSuccess(true);
    setShowPayment(false);
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  const handlePaymentError = (error: string) => {
    setPaymentError(error);
  };

  const handlePaymentClose = () => {
    setShowPayment(false);
    setPaymentError('');
  };

  if (showQueueTracker) {
    return (
      <Grid size={{xs: 12}}>
        <Grid container spacing={2}>
          <Grid size={{xs: 12, md: 7}}>
            <Card 
              sx={{ 
                height: '100%',
                border: isUpcoming && viewType === 'patient' ? '2px solid' : 
                        isPendingPayment ? '2px solid' : '1px solid',
                borderColor: isUpcoming && viewType === 'patient' ? 'primary.main' :
                             isPendingPayment ? 'warning.main' : 'divider',
                opacity: ['COMPLETED', 'CANCELLED'].includes(appointment.status) ? 0.7 : 1,
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: 4,
                  transform: 'translateY(-2px)'
                }
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                  <Box>
                    <Chip 
                      label={getStatusLabel(appointment.status)}
                      color={getStatusColor(appointment.status)}
                      size="small"
                      sx={{ mb: 1 }}
                    />
                    {appointment.queueNumber && (
                      <Chip 
                        icon={<Queue />}
                        label={`#${appointment.queueNumber}`}
                        variant="outlined"
                        size="small"
                        sx={{ ml: 1, mb: 1 }}
                      />
                    )}
                  </Box>
                  {showCancel && onCancel && (
                    <Button
                      size="small"
                      color="error"
                      startIcon={<Cancel />}
                      onClick={onCancel}
                    >
                      Cancel
                    </Button>
                  )}
                </Box>

                <Box display="flex" alignItems="center" mb={2}>
                  <CalendarToday sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(appointment.appointmentDate)}
                  </Typography>
                </Box>

                <Box display="flex" alignItems="center" mb={2}>
                  <Schedule sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                  <Typography variant="body2" color="text.secondary">
                    {formatTime(appointment.appointmentTime)}
                  </Typography>
                </Box>

                <Box display="flex" alignItems="center" mb={2}>
                  <Person sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                  <Typography variant="body1" fontWeight="medium">
                    Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
                  </Typography>
                </Box>

                <Box display="flex" alignItems="center" mb={2}>
                  <LocalHospital sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                  <Typography variant="body2" color="text.secondary">
                    {appointment.doctor.officeNumber && (
                      <Typography component="span" sx={{ ml: 1 }}>
                        Office {appointment.doctor.officeNumber}
                      </Typography>
                    )}
                  </Typography>
                </Box>

                {appointment.price && appointment.price > 0 && (
                  <Box display="flex" alignItems="center" mb={2}>
                    <AttachMoney sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                    <Typography variant="body2" color="text.secondary">
                      ${appointment.price.toFixed(2)}
                    </Typography>
                  </Box>
                )}

                {isPendingPayment && !paymentSuccess && (
                  <Box sx={{ mt: 2, mb: 2 }}>
                    <Alert severity="warning" sx={{ mb: 1 }}>
                      Payment required to confirm appointment
                    </Alert>
                    <Button
                      variant="contained"
                      color="warning"
                      startIcon={<Payment />}
                      onClick={() => setShowPayment(true)}
                      fullWidth
                    >
                      Pay Now
                    </Button>
                  </Box>
                )}

                {paymentSuccess && (
                  <Box sx={{ mt: 2, mb: 2 }}>
                    <Alert severity="success">
                      Payment successful! Your appointment is confirmed.
                    </Alert>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{xs: 12, md: 5}}>
            <QueueTracker
              patientId={appointment.patient.id}
              doctorId={appointment.doctor.id}
              date={appointment.appointmentDate}
              appointmentId={appointment.id}
            />
          </Grid>
        </Grid>

        <Dialog
          open={showPayment}
          onClose={handlePaymentClose}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Appointment Details
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Doctor:</strong> Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Date:</strong> {formatDate(appointment.appointmentDate)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Time:</strong> {formatTime(appointment.appointmentTime)}
              </Typography>
            </Box>

            <PaymentForm
              appointmentData={mockPaymentData}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
            />

            {paymentError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                <strong>Payment Error:</strong> {paymentError}
              </Alert>
            )}
          </DialogContent>
        </Dialog>
      </Grid>
    );
  }

  // Regular appointment card without queue tracker
  return (
    <Grid size={{xs: 12, md: 6, lg: 4}}>
      <Card 
        sx={{ 
          height: '100%',
          border: isUpcoming && viewType === 'patient' ? '2px solid' : 
                  isPendingPayment ? '2px solid' : '1px solid',
          borderColor: isUpcoming && viewType === 'patient' ? 'primary.main' :
                       isPendingPayment ? 'warning.main' : 'divider',
          opacity: ['COMPLETED', 'CANCELLED'].includes(appointment.status) ? 0.7 : 1,
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: 4,
            transform: 'translateY(-2px)'
          }
        }}
      >
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
            <Box>
              <Chip 
                label={getStatusLabel(appointment.status)}
                color={getStatusColor(appointment.status)}
                size="small"
                sx={{ mb: 1 }}
              />
              {appointment.queueNumber && (
                <Chip 
                  icon={<Queue />}
                  label={`#${appointment.queueNumber}`}
                  variant="outlined"
                  size="small"
                  sx={{ ml: 1, mb: 1 }}
                />
              )}
            </Box>
            {showCancel && onCancel && (
              <Button
                size="small"
                color="error"
                startIcon={<Cancel />}
                onClick={onCancel}
              >
                Cancel
              </Button>
            )}
          </Box>

          {viewType === 'patient' && (
            <Box display="flex" alignItems="center" mb={2}>
              <CalendarToday sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
              <Typography variant="body2" color="text.secondary">
                {formatDate(appointment.appointmentDate)}
              </Typography>
            </Box>
          )}

          <Box display="flex" alignItems="center" mb={2}>
            <Schedule sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
            <Typography variant="body2" color="text.secondary">
              {formatTime(appointment.appointmentTime)}
            </Typography>
          </Box>

          {viewType === 'doctor' && (
            <Box display="flex" alignItems="center" mb={2}>
              <Person sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
              <Typography variant="h6" fontWeight="medium">
                {appointment.patient.firstName} {appointment.patient.lastName}
              </Typography>
            </Box>
          )}

          {viewType === 'patient' && (
            <>
              <Box display="flex" alignItems="center" mb={2}>
                <Person sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                <Typography variant="body1" fontWeight="medium">
                  Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
                </Typography>
              </Box>

              <Box display="flex" alignItems="center" mb={2}>
                <LocalHospital sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                <Typography variant="body2" color="text.secondary">
                  {appointment.doctor.officeNumber && (
                    <Typography component="span" sx={{ ml: 1 }}>
                      Office {appointment.doctor.officeNumber}
                    </Typography>
                  )}
                </Typography>
              </Box>

              {appointment.price && appointment.price > 0 && (
                <Box display="flex" alignItems="center" mb={2}>
                  <AttachMoney sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                  <Typography variant="body2" color="text.secondary">
                    ${appointment.price.toFixed(2)}
                  </Typography>
                </Box>
              )}
            </>
          )}

          {viewType === 'doctor' && appointment.symptoms && (
            <Box mb={2}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Symptoms:</strong>
              </Typography>
              <Typography variant="body2">
                {appointment.symptoms}
              </Typography>
            </Box>
          )}

          {viewType === 'patient' && isPendingPayment && !paymentSuccess && (
            <Box sx={{ mt: 2, mb: 2 }}>
              <Alert severity="warning" sx={{ mb: 1 }}>
                Payment required to confirm appointment
              </Alert>
              <Button
                variant="contained"
                color="warning"
                startIcon={<Payment />}
                onClick={() => setShowPayment(true)}
                fullWidth
              >
                Pay Now
              </Button>
            </Box>
          )}

          {paymentSuccess && (
            <Box sx={{ mt: 2, mb: 2 }}>
              <Alert severity="success">
                Payment successful! Your appointment is confirmed.
              </Alert>
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={showPayment}
        onClose={handlePaymentClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Complete Payment</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              Appointment Details
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Doctor:</strong> Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Date:</strong> {formatDate(appointment.appointmentDate)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Time:</strong> {formatTime(appointment.appointmentTime)}
            </Typography>
          </Box>

          <PaymentForm
            appointmentData={mockPaymentData}
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentError={handlePaymentError}
          />

          {paymentError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              <strong>Payment Error:</strong> {paymentError}
            </Alert>
          )}
        </DialogContent>
      </Dialog>
    </Grid>
  );
};

export default AppointmentCard;