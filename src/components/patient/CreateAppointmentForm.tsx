import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
  Box,
  Typography,
  Chip
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { createAppointmentWithWaitTime, getAvailableTimes, setAvailableTimes } from '../../store/slices/appointmentSlice';
import { getAllDoctors } from '../../store/slices/doctorSlice';
import PaymentForm from './PaymentForm';
import { CreateAppointmentRequest, DoctorDTO, AppointmentWithWaitTimeDTO } from '../../types';
import { format, addMinutes, isBefore, startOfDay, isToday } from 'date-fns';

interface CreateAppointmentFormProps {
  open: boolean;
  onClose: () => void;
  patientId: number;
}

const CreateAppointmentForm: React.FC<CreateAppointmentFormProps> = ({
  open,
  onClose,
  patientId
}) => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.appointment);
  const { doctors } = useAppSelector((state) => state.doctor);
  const availableTimes = useAppSelector(state => state.appointment.availableTimes);
  
  const [formData, setFormData] = useState<{
    doctorId: number | '';
    appointmentDate: Date | null;
    appointmentTime: string;
    endTime: Date | null;
    price: string;
    symptoms: string;
  }>({
    doctorId: '',
    appointmentDate: null,
    appointmentTime: '',
    endTime: null,
    price: '',
    symptoms: ''
  });

  const [formErrors, setFormErrors] = useState<{
    doctorId?: string;
    appointmentDate?: string;
    appointmentTime?: string;
    endTime?: string;
    price?: string;
  }>({});

  const [waitTimePreview, setWaitTimePreview] = useState<{
    estimatedWaitTime?: string;
    waitTimeMinutes?: number;
    waitTimePredicted?: boolean;
  }>({});

  const [loadingTimes, setLoadingTimes] = useState(false);
  const [lastTimesFetch, setLastTimesFetch] = useState<string>('');
  
  const isUnmountedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [showPayment, setShowPayment] = useState(false);
  const [appointmentWithPayment, setAppointmentWithPayment] = useState<AppointmentWithWaitTimeDTO | null>(null);
  const [paymentError, setPaymentError] = useState<string>('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (open) {
      dispatch(getAllDoctors());
    }
  }, [open, dispatch]);

  useEffect(() => {
    if (formData.appointmentTime && formData.appointmentDate && !isUnmountedRef.current) {
      try {
        const [hours, minutes] = formData.appointmentTime.split(':').map(Number);
        const appointmentDateTime = new Date(formData.appointmentDate);
        appointmentDateTime.setHours(hours, minutes, 0, 0);
        const endTime = addMinutes(appointmentDateTime, 30);
        setFormData(prev => ({ ...prev, endTime }));
      } catch (error) {
        console.error('Error calculating end time:', error);
      }
    }
  }, [formData.appointmentTime, formData.appointmentDate]);

  const loadAvailableTimes = useCallback(async () => {
    if (!formData.doctorId || !formData.appointmentDate || isUnmountedRef.current) {
      return;
    }

    const date = format(formData.appointmentDate, "yyyy-MM-dd");
    const fetchKey = `${formData.doctorId}-${date}`;
    
    if (fetchKey === lastTimesFetch || loadingTimes) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    
    setLoadingTimes(true);
    setLastTimesFetch(fetchKey);
    
    try {
      console.log('Loading times for:', { doctorId: formData.doctorId, date });
      await dispatch(getAvailableTimes({ 
        doctorId: Number(formData.doctorId), 
        date 
      })).unwrap();
    } catch (error: any) {
      if (error.name !== 'AbortError' && !isUnmountedRef.current) {
        console.error('Failed to load available times:', error);
        dispatch(setAvailableTimes([]));
      }
    } finally {
      if (!isUnmountedRef.current) {
        setLoadingTimes(false);
      }
    }
  }, [formData.doctorId, formData.appointmentDate, dispatch, lastTimesFetch, loadingTimes]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadAvailableTimes();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [loadAvailableTimes]);

  const validateForm = (): boolean => {
    const errors: typeof formErrors = {};

    if (!formData.doctorId) {
      errors.doctorId = 'Please select a doctor';
    }

    if (!formData.appointmentDate) {
      errors.appointmentDate = 'Please select an appointment date';
    } else if (isBefore(formData.appointmentDate, startOfDay(new Date()))) {
      errors.appointmentDate = 'Appointment date cannot be in the past';
    }

    if (!formData.appointmentTime) {
      errors.appointmentTime = 'Please select an appointment time';
    }

    if (!formData.endTime) {
      errors.endTime = 'End time is required';
    }

    if (formData.price && (isNaN(Number(formData.price)) || Number(formData.price) < 0)) {
      errors.price = 'Price must be a valid positive number';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!validateForm() || isUnmountedRef.current) {
    return;
  }

  try {
    const appointmentData: CreateAppointmentRequest = {
      patientId,
      doctorId: Number(formData.doctorId),
      appointmentDate: format(formData.appointmentDate!, 'yyyy-MM-dd'),
      appointmentTime: formData.appointmentTime,
      endTime: format(formData.endTime!, 'HH:mm:ss'),
      price: 100,
      symptoms: formData.symptoms || undefined
    };

    console.log('Submitting appointment:', appointmentData);
    const result = await dispatch(createAppointmentWithWaitTime(appointmentData)).unwrap();
    
    if (!isUnmountedRef.current) {
        if (result.paymentRequired) {
        setAppointmentWithPayment(result);
        setShowPayment(true);
        setPaymentError('');
        setPaymentSuccess(false);
      } else {
        handleClose();
      }
    }
      
    } catch (error) {
      console.error('Failed to create appointment:', error);
    }
  };

  const handleClose = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    setFormData({
      doctorId: '',
      appointmentDate: null,
      appointmentTime: '',
      endTime: null,
      price: '',
      symptoms: ''
    });
    setFormErrors({});
    setWaitTimePreview({});
    setLoadingTimes(false);
    setLastTimesFetch('');
    
    dispatch(setAvailableTimes([]));
    
    onClose();
  };

const handlePaymentSuccess = () => {
  setPaymentSuccess(true);
  setShowPayment(false);
  setTimeout(() => {
    handleClose();
  }, 2000);
};

const handlePaymentError = (error: string) => {
  setPaymentError(error);
};

  const selectedDoctor = doctors.find(doc => doc.id === formData.doctorId);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog 
        open={open} 
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { minHeight: '600px' }
        }}
      >
        <DialogTitle>
          <Typography variant="h5" component="div">
            Schedule New Appointment
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Book an appointment and see estimated wait time
          </Typography>
        </DialogTitle>

        <form onSubmit={handleSubmit}>
          <DialogContent>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Grid container spacing={3}>
              <Grid size={{xs: 12}}>
                <FormControl fullWidth error={!!formErrors.doctorId}>
                  <InputLabel>Select Doctor</InputLabel>
                  <Select
                    value={formData.doctorId}
                    label="Select Doctor"
                    onChange={(e) => {
                      setFormData(prev => ({ 
                        ...prev, 
                        doctorId: e.target.value as number,
                        appointmentTime: ''
                      }));
                      dispatch(setAvailableTimes([]));
                    }}
                  >
                    {doctors.map((doctor) => (
                      <MenuItem key={doctor.id} value={doctor.id}>
                        <Box>
                          <Typography variant="body1">
                            Dr. {doctor.user.firstName} {doctor.user.lastName}
                          </Typography>
                          {doctor.officeNumber && (
                            <Typography variant="body2" color="text.secondary">
                              Office: {doctor.officeNumber}
                            </Typography>
                          )}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  {formErrors.doctorId && (
                    <Typography variant="caption" color="error">
                      {formErrors.doctorId}
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{xs: 12, md: 6}}>
                <DatePicker
                  label="Appointment Date"
                  value={formData.appointmentDate}
                  onChange={(date) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      appointmentDate: date,
                      appointmentTime: ''
                    }));
                    dispatch(setAvailableTimes([]));
                  }}
                  minDate={new Date()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!formErrors.appointmentDate,
                      helperText: formErrors.appointmentDate
                    }
                  }}
                />
              </Grid>

              <Grid size={{xs: 12, md: 6}}>
                <FormControl fullWidth error={!!formErrors.appointmentTime}>
                  <InputLabel>Appointment Time</InputLabel>
                  <Select
                    value={formData.appointmentTime}
                    label="Appointment Time"
                    onChange={(e) => {
                      setFormData(prev => ({ 
                        ...prev, 
                        appointmentTime: e.target.value as string 
                      }));
                    }}
                    disabled={!formData.doctorId || !formData.appointmentDate || loadingTimes}
                  >
                    {loadingTimes ? (
                      <MenuItem disabled>
                        <CircularProgress size={20} sx={{ mr: 1 }} />
                        Loading available times...
                      </MenuItem>
                    ) : availableTimes.length === 0 ? (
                      <MenuItem disabled>
                        {formData.doctorId && formData.appointmentDate 
                          ? "No available times for selected date" 
                          : "Select doctor and date first"}
                      </MenuItem>
                    ) : (
                      availableTimes.map((time, idx) => (
                        <MenuItem key={idx} value={time}>
                          {time}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {formErrors.appointmentTime && (
                    <Typography variant="caption" color="error">
                      {formErrors.appointmentTime}
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{xs: 12}}>
                <Box sx={{ 
                  p: 2, 
                  backgroundColor: 'grey.100', 
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'grey.300'
                }}>
                  <Typography variant="body1" fontWeight="medium">
                    Appointment price: 100 PLN
                  </Typography>
                </Box>
              </Grid>

              <Grid size={{xs: 12}}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Symptoms or Reason for Visit (optional)"
                  value={formData.symptoms}
                  onChange={(e) => setFormData(prev => ({ ...prev, symptoms: e.target.value }))}
                />
              </Grid>

            </Grid>
          </DialogContent>

          {showPayment && appointmentWithPayment && (
  <div style={{ marginTop: '20px' }}>
    <div style={{ 
      padding: '16px', 
      backgroundColor: '#e8f5e8', 
      borderRadius: '4px', 
      marginBottom: '16px' 
    }}>
      <h3>Appointment Created Successfully!</h3>
      <p><strong>Doctor:</strong> Dr. {selectedDoctor?.user.firstName} {selectedDoctor?.user.lastName}</p>
      <p><strong>Date:</strong> {formData.appointmentDate ? format(formData.appointmentDate, 'dd/MM/yyyy') : ''}</p>
      <p><strong>Time:</strong> {formData.appointmentTime}</p>
    </div>

    <PaymentForm
      appointmentData={appointmentWithPayment}
      onPaymentSuccess={handlePaymentSuccess}
      onPaymentError={handlePaymentError}
    />

    {paymentError && (
      <div style={{
        padding: '12px',
        backgroundColor: '#ffebee',
        border: '1px solid #f44336',
        borderRadius: '4px',
        marginTop: '16px',
        color: '#c62828'
      }}>
        <strong>Payment Error:</strong> {paymentError}
      </div>
    )}
  </div>
)}

{paymentSuccess && (
  <div style={{
    padding: '16px',
    backgroundColor: '#e8f5e8',
    border: '1px solid #4caf50',
    borderRadius: '4px',
    marginTop: '16px',
    textAlign: 'center'
  }}>
    <h3>Payment Successful!</h3>
    <p>Your appointment has been confirmed. You will be redirected shortly.</p>
  </div>
)}

          <DialogActions sx={{ p: 3, pt: 1 }}>
  {!showPayment && !paymentSuccess && (
    <>
      <Button 
        onClick={handleClose}
        disabled={isLoading}
      >
        Cancel
      </Button>
      <Button 
        type="submit"
        variant="contained"
        disabled={isLoading}
        startIcon={isLoading ? <CircularProgress size={20} /> : null}
      >
        {isLoading ? 'Creating...' : 'Create Appointment'}
      </Button>
    </>
  )}
  {showPayment && (
    <Button onClick={handleClose}>
      Cancel Appointment
    </Button>
  )}
</DialogActions>
        </form>
      </Dialog>
    </LocalizationProvider>
  );
};

export default CreateAppointmentForm;