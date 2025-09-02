import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Grid,
} from '@mui/material';
import { Queue } from '@mui/icons-material';
import { AppointmentDTO, AppointmentStatusEnum } from '../../types';

interface QueueOverviewProps {
  appointments: AppointmentDTO[];
  currentQueueNumber: number;
}

const QueueOverview: React.FC<QueueOverviewProps> = ({ appointments, currentQueueNumber }) => {
  const currentAppointment = appointments.find(
    apt => apt.status === AppointmentStatusEnum.IN_PROGRESS
  );

  const waitingAppointments = appointments.filter(
    apt => apt.status === AppointmentStatusEnum.SCHEDULED
  );

  const completedAppointments = appointments.filter(
    apt => apt.status === AppointmentStatusEnum.COMPLETED
  );

  const cancelledAppointments = appointments.filter(
    apt => apt.status === AppointmentStatusEnum.CANCELLED
  );

  const inProgressCount = currentAppointment ? 1 : 0;
  const waitingCount = waitingAppointments.length;
  const completedCount = completedAppointments.length;
  const cancelledCount = cancelledAppointments.length;
  const totalCount = appointments.length;

  return (
    <Card sx={{ mb: 3, bgcolor: 'primary.50', border: '1px solid', borderColor: 'primary.200' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" color="primary.main">
            Queue Overview
          </Typography>
          <Chip 
            icon={<Queue />}
            label={`Currently serving: #${currentQueueNumber}`}
            color="primary"
            sx={{ fontWeight: 'bold' }}
          />
        </Box>
        
        <Grid container spacing={2}>
          <Grid size={{xs: 12, sm: 2.4}}>
            <Box textAlign="center">
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {inProgressCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">In Progress</Typography>
            </Box>
          </Grid>
          <Grid size={{xs: 12, sm: 2.4}}>
            <Box textAlign="center">
              <Typography variant="h4" color="info.main" fontWeight="bold">
                {waitingCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">Waiting</Typography>
            </Box>
          </Grid>
          <Grid size={{xs: 12, sm: 2.4}}>
            <Box textAlign="center">
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {completedCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">Completed</Typography>
            </Box>
          </Grid>
          <Grid size={{xs: 12, sm: 2.4}}>
            <Box textAlign="center">
              <Typography variant="h4" color="error.main" fontWeight="bold">
                {cancelledCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">Cancelled</Typography>
            </Box>
          </Grid>
          <Grid size={{xs: 12, sm: 2.4}}>
            <Box textAlign="center">
              <Typography variant="h4" color="primary.main" fontWeight="bold">
                {totalCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">Total Today</Typography>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default QueueOverview;