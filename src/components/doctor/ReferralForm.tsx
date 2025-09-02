import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { AppointmentDTO, CreateReferralRequest } from '../../types';
import { referralService } from '../../services/referralService';

interface ReferralFormProps {
  open: boolean;
  onClose: () => void;
  appointment: AppointmentDTO;
  doctorId: number;
  onSuccess: (referralCode: string) => void;
}

const specializations = [
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Gynecology',
  'Urology',
  'Psychiatry'
];


const ReferralForm: React.FC<ReferralFormProps> = ({
  open,
  onClose,
  appointment,
  doctorId,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<{
    specialization: string;
    reason: string;
    validUntil: Date | null;
  }>({
    specialization: '',
    reason: '',
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!formData.specialization || !formData.reason || !formData.validUntil) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const referralRequest: CreateReferralRequest = {
        patientId: appointment.patient.id,
        issuingDoctorId: doctorId,
        specialization: formData.specialization,
        reason: formData.reason,
        validUntil: formData.validUntil.toISOString().split('T')[0], // Convert to YYYY-MM-DD format
      };

      const referral = await referralService.create(referralRequest);
      onSuccess(referral.referenceNumber);
      onClose();
      
      setFormData({
        specialization: '',
        reason: '',
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create referral');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
      setError(null);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>
          Create E-Referral
        </DialogTitle>
        
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Patient Information
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {appointment.patient.firstName} {appointment.patient.lastName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Age: {appointment.patient.age}
            </Typography>
          </Box>

          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Specialization *</InputLabel>
            <Select
              value={formData.specialization}
              onChange={(e) => setFormData(prev => ({ ...prev, specialization: e.target.value }))}
              label="Specialization *"
              disabled={isLoading}
            >
              {specializations.map((spec) => (
                <MenuItem key={spec} value={spec}>
                  {spec}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Reason for Referral *"
            value={formData.reason}
            onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
            sx={{ mb: 3 }}
            disabled={isLoading}
            placeholder="Please describe the medical reason for this referral..."
          />

          <DatePicker
            label="Valid Until *"
            value={formData.validUntil}
            onChange={(date) => setFormData(prev => ({ ...prev, validUntil: date }))}
            disabled={isLoading}
            minDate={new Date()}
            slotProps={{
              textField: {
                fullWidth: true,
                sx: { mb: 2 }
              }
            }}
          />

          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            The referral will be valid until the selected date. Patient can use it to book appointments with specialists.
          </Typography>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            variant="contained"
            disabled={isLoading || !formData.specialization || !formData.reason || !formData.validUntil}
            startIcon={isLoading ? <CircularProgress size={20} /> : undefined}
          >
            Create Referral
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default ReferralForm;