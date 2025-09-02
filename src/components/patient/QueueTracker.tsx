import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  CircularProgress,
  Alert,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  Schedule,
  Person,
  Queue,
  AccessTime,
  Refresh
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getPatientQueueStatus, refreshWaitTime, clearQueueStatus } from '../../store/slices/appointmentSlice';
import { AppointmentStatusEnum } from '../../types';

interface QueueTrackerProps {
  patientId: number;
  doctorId: number;
  date: string;
  appointmentId: number;
}

const QueueTracker: React.FC<QueueTrackerProps> = ({ 
  patientId, 
  doctorId, 
  date, 
  appointmentId 
}) => {
  const dispatch = useAppDispatch();
  const { queueStatus, isLoading, error } = useAppSelector((state) => state.appointment);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [predictionTimestamp, setPredictionTimestamp] = useState(Date.now());

  useEffect(() => {
    const fetchQueueStatus = () => {
      dispatch(getPatientQueueStatus({ patientId, doctorId, date }));
    };

    fetchQueueStatus();

    const interval = setInterval(fetchQueueStatus, 10000);

    return () => {
      clearInterval(interval);
      dispatch(clearQueueStatus());
    };
  }, [dispatch, patientId, doctorId, date]);

  useEffect(() => {
    const refreshAI = () => {
      if (queueStatus?.appointment.status === AppointmentStatusEnum.SCHEDULED) {
        dispatch(refreshWaitTime(appointmentId));
        setTimeElapsed(0);
        setLastRefresh(Date.now());
      }
    };

    const initialTimeout = setTimeout(refreshAI, 1);
    
    const interval = setInterval(refreshAI, 15 * 60 * 1000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [dispatch, appointmentId, queueStatus?.appointment.status]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRefreshWaitTime = async () => {
    if (isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await dispatch(getPatientQueueStatus({ patientId, doctorId, date })).unwrap();
      
      if (queueStatus?.appointment.status === AppointmentStatusEnum.SCHEDULED) {
        await dispatch(refreshWaitTime(appointmentId)).unwrap();
      }
      
      setTimeElapsed(0);
      setLastRefresh(Date.now());
    } catch (error) {
      console.error('Failed to refresh queue status:', error);
    } finally {
      setIsRefreshing(false);
    }
    setPredictionTimestamp(Date.now());
  };

  const getSmartWaitTime = (): number => {
  if (!queueStatus) return 0;
  const { appointment } = queueStatus;
  return appointment.predictedWaitSeconds || 0;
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

  const getRemainingWaitTime = (): number => {
    return getSmartWaitTime();
  };

  const getStatusColor = (status: AppointmentStatusEnum) => {
    switch (status) {
      case AppointmentStatusEnum.IN_PROGRESS:
        return 'success';
      case AppointmentStatusEnum.SCHEDULED:
        return queueStatus?.peopleAhead === 0 ? 'warning' : 'info';
      case AppointmentStatusEnum.COMPLETED:
        return 'success';
      default:
        return 'default';
    }
  };

  if (isLoading && !queueStatus) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="center" alignItems="center" py={4}>
            <CircularProgress />
            <Typography sx={{ ml: 2 }}>Loading queue status...</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (error && !queueStatus) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Error loading queue status: {error}
      </Alert>
    );
  }

  if (!queueStatus) {
    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        Queue information not available
      </Alert>
    );
  }

  const { appointment, currentNumber, peopleAhead, statusMessage } = queueStatus;
  const remainingWaitTime = getRemainingWaitTime();

  return (
    <Card sx={{ 
      border: appointment.status === AppointmentStatusEnum.IN_PROGRESS ? '2px solid' : '1px solid',
      borderColor: appointment.status === AppointmentStatusEnum.IN_PROGRESS ? 'success.main' : 'divider'
    }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5" fontWeight="bold">
            Queue Status
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            
            <Button
              variant="outlined"
              size="small"
              startIcon={isRefreshing ? <CircularProgress size={16} /> : <Refresh />}
              onClick={handleRefreshWaitTime}
              disabled={isRefreshing}
              sx={{ minWidth: 'auto' }}
            >
              {isRefreshing ? 'Updating...' : 'Refresh'}
            </Button>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ mb: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Box display="flex" alignItems="center">
              <Queue sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="body1" fontWeight="medium">
                Your number: #{appointment.queueNumber}
              </Typography>
            </Box>
            
            <Box display="flex" alignItems="center">
              <Typography variant="body1" color="text.secondary">
                Currently serving: #{currentNumber}
              </Typography>
            </Box>
          </Box>

          {appointment.queueNumber && appointment.queueNumber > 0 && (
            <Box sx={{ mb: 2 }}>
              <LinearProgress 
                variant="determinate" 
                value={Math.min(100, (currentNumber / appointment.queueNumber) * 100)}
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Box>
          )}

          <Alert 
            severity={
              appointment.status === AppointmentStatusEnum.IN_PROGRESS ? 'success' :
              peopleAhead === 0 ? 'warning' : 'info'
            }
            sx={{ mb: 2 }}
          >
            <Typography variant="body1" fontWeight="medium">
              {statusMessage}
            </Typography>
          </Alert>
        </Box>

        {appointment.status === AppointmentStatusEnum.SCHEDULED && (
          <Box sx={{ mb: 3 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <AccessTime sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="body1" fontWeight="medium">
                Estimated wait time:
              </Typography>
            </Box>

            <Box>
              {remainingWaitTime > 0 ? (
                <Typography variant="h6" color="primary.main" fontWeight="bold">
                  ~{formatWaitTime(remainingWaitTime)}
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  You should be called soon!
                </Typography>
              )}
            </Box>
          </Box>
        )}

        <Box sx={{ 
          backgroundColor: 'grey.50', 
          borderRadius: 1, 
          p: 2,
          border: '1px solid',
          borderColor: 'grey.200'
        }}>
          <Typography variant="caption" color="text.secondary" display="block" mb={1}>
            <strong>Last updated:</strong> {new Date(lastRefresh).toLocaleTimeString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Status updates automatically every 10 seconds
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default QueueTracker;