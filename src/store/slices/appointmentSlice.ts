import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { appointmentService } from '../../services/appointmentService';
import { AppointmentDTO, CreateAppointmentRequest, UpdateAppointmentStatusRequest, AppointmentStatusEnum, AppointmentWithWaitTimeDTO, QueueStatusResponse } from '../../types';

interface AppointmentState {
  appointments: AppointmentDTO[];
  patientAppointments: AppointmentDTO[];
  doctorAppointments: AppointmentDTO[];
  currentAppointment: AppointmentDTO | null;
  queueAppointments: AppointmentDTO[];
  currentQueueNumber: number;
  lastWaitTimePrediction: {
    estimatedWaitTime?: string;
    waitTimeMinutes?: number;
    waitTimePredicted: boolean;
  } | null;
  isLoading: boolean;
  availableTimes: string[];
  queueStatus: QueueStatusResponse | null;
  error: string | null;
}

const initialState: AppointmentState = {
  appointments: [],
  patientAppointments: [],
  doctorAppointments: [],
  currentAppointment: null,
  queueAppointments: [],
  currentQueueNumber: 0,
  lastWaitTimePrediction: null,
  isLoading: false,
  availableTimes: [],
  queueStatus: null,
  error: null,
};

export const createAppointment = createAsyncThunk(
  'appointment/create',
  async (appointmentData: CreateAppointmentRequest, { rejectWithValue }) => {
    try {
      return await appointmentService.create(appointmentData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to create appointment';
      return rejectWithValue(message);
    }
  }
);

export const createAppointmentWithWaitTime = createAsyncThunk(
  'appointment/createWithWaitTime',
  async (appointmentData: CreateAppointmentRequest, { rejectWithValue }) => {
    try {
      return await appointmentService.createWithWaitTime(appointmentData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to create appointment with wait time';
      return rejectWithValue(message);
    }
  }
);

export const getAppointmentById = createAsyncThunk(
  'appointment/getById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await appointmentService.getById(id);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get appointment';
      return rejectWithValue(message);
    }
  }
);

export const getAllAppointments = createAsyncThunk(
  'appointment/getAll',
  async (_, { rejectWithValue }) => {
    try {
      return await appointmentService.getAll();
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get appointments';
      return rejectWithValue(message);
    }
  }
);

export const getPatientAppointments = createAsyncThunk(
  'appointment/getByPatient',
  async (patientId: number, { rejectWithValue }) => {
    try {
      return await appointmentService.getByPatient(patientId);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get patient appointments';
      return rejectWithValue(message);
    }
  }
);

export const getDoctorAppointmentsByDate = createAsyncThunk(
  'appointment/getByDoctorAndDate',
  async ({ doctorId, date }: { doctorId: number; date: string }, { rejectWithValue }) => {
    try {
      return await appointmentService.getByDoctorAndDate(doctorId, date);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get doctor appointments';
      return rejectWithValue(message);
    }
  }
);

export const getAppointmentsByStatus = createAsyncThunk(
  'appointment/getByStatus',
  async (status: AppointmentStatusEnum, { rejectWithValue }) => {
    try {
      return await appointmentService.getByStatus(status);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get appointments by status';
      return rejectWithValue(message);
    }
  }
);

export const getDoctorQueue = createAsyncThunk(
  'appointment/getDoctorQueue',
  async ({ doctorId, date }: { doctorId: number; date: string }, { rejectWithValue }) => {
    try {
      return await appointmentService.getDoctorQueue(doctorId, date);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get doctor queue';
      return rejectWithValue(message);
    }
  }
);

export const updateAppointmentStatus = createAsyncThunk(
  'appointment/updateStatus',
  async ({ id, statusData }: { id: number; statusData: UpdateAppointmentStatusRequest }, { rejectWithValue }) => {
    try {
      return await appointmentService.updateStatus(id, statusData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update appointment status';
      return rejectWithValue(message);
    }
  }
);

export const updateAppointment = createAsyncThunk(
  'appointment/update',
  async ({ id, appointmentData }: { id: number; appointmentData: CreateAppointmentRequest }, { rejectWithValue }) => {
    try {
      return await appointmentService.update(id, appointmentData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update appointment';
      return rejectWithValue(message);
    }
  }
);

export const deleteAppointment = createAsyncThunk(
  'appointment/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await appointmentService.delete(id);
      return id;
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to delete appointment';
      return rejectWithValue(message);
    }
  }
);

export const getCurrentQueueNumber = createAsyncThunk(
  'appointment/getCurrentQueueNumber',
  async ({ doctorId, date }: { doctorId: number; date: string }, { rejectWithValue }) => {
    try {
      return await appointmentService.getCurrentQueueNumber(doctorId, date);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get current queue number';
      return rejectWithValue(message);
    }
  }
);

export const advanceQueue = createAsyncThunk(
  'appointment/advanceQueue',
  async ({ doctorId, date }: { doctorId: number; date: string }, { rejectWithValue }) => {
    try {
      await appointmentService.advanceQueue(doctorId, date);
      return { doctorId, date };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to advance queue';
      return rejectWithValue(message);
    }
  }
);

export const getAvailableTimes = createAsyncThunk(
  'appointment/getAvailableTimes',
  async ({ doctorId, date }: { doctorId: number; date: string }, { rejectWithValue }) => {
    try {
      return await appointmentService.getAvailableTimes(doctorId, date);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get available times';
      return rejectWithValue(message);
    }
  }
);

export const getPatientQueueStatus = createAsyncThunk(
  'appointment/getPatientQueueStatus',
  async ({ patientId, doctorId, date }: { patientId: number; doctorId: number; date: string }, { rejectWithValue }) => {
    try {
      return await appointmentService.getPatientQueueStatus(patientId, doctorId, date);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get queue status';
      return rejectWithValue(message);
    }
  }
);

export const refreshWaitTime = createAsyncThunk(
  'appointment/refreshWaitTime',
  async (appointmentId: number, { rejectWithValue }) => {
    try {
      return await appointmentService.refreshWaitTime(appointmentId);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to refresh wait time';
      return rejectWithValue(message);
    }
  }
);

export const confirmAppointmentPayment = createAsyncThunk(
  'appointment/confirmPayment',
  async ({ appointmentId, paymentId }: { appointmentId: number; paymentId: number }, { rejectWithValue }) => {
    try {
      const result = await appointmentService.confirmPayment(appointmentId, paymentId);
      return result;
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to confirm payment';
      return rejectWithValue(message);
    }
  }
);


const appointmentSlice = createSlice({
  name: 'appointment',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearAppointments: (state) => {
      state.appointments = [];
      state.patientAppointments = [];
      state.doctorAppointments = [];
      state.queueAppointments = [];
    },
    setCurrentAppointment: (state, action: PayloadAction<AppointmentDTO>) => {
      state.currentAppointment = action.payload;
    },
    clearCurrentAppointment: (state) => {
      state.currentAppointment = null;
    },
    clearWaitTimePrediction: (state) => {
      state.lastWaitTimePrediction = null;
    },
    clearQueueStatus: (state) => {
      state.queueStatus = null;
    },
    setAvailableTimes: (state, action: PayloadAction<string[]>) => {
      state.availableTimes = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createAppointment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createAppointment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.appointments.push(action.payload);
        state.patientAppointments.push(action.payload);
      })
      .addCase(createAppointment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createAppointmentWithWaitTime.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.lastWaitTimePrediction = null;
      })
      .addCase(createAppointmentWithWaitTime.fulfilled, (state, action) => {
        state.isLoading = false;
        const appointmentWithWaitTime = action.payload;
        state.appointments.push(appointmentWithWaitTime.appointment);
        state.patientAppointments.push(appointmentWithWaitTime.appointment);
        
        state.lastWaitTimePrediction = {
          estimatedWaitTime: appointmentWithWaitTime.estimatedWaitTime,
          waitTimeMinutes: appointmentWithWaitTime.waitTimeMinutes,
          waitTimePredicted: appointmentWithWaitTime.waitTimePredicted
        };
      })
      .addCase(createAppointmentWithWaitTime.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.lastWaitTimePrediction = null;
      })
      
      .addCase(getAppointmentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAppointmentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentAppointment = action.payload;
      })
      .addCase(getAppointmentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getAllAppointments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllAppointments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.appointments = action.payload;
      })
      .addCase(getAllAppointments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getPatientAppointments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getPatientAppointments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.patientAppointments = action.payload;
      })
      .addCase(getPatientAppointments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getDoctorAppointmentsByDate.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDoctorAppointmentsByDate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.doctorAppointments = action.payload;
      })
      .addCase(getDoctorAppointmentsByDate.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getDoctorQueue.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDoctorQueue.fulfilled, (state, action) => {
        state.isLoading = false;
        state.queueAppointments = action.payload;
      })
      .addCase(getDoctorQueue.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(updateAppointmentStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAppointmentStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedAppointment = action.payload;
        
        const updateArrays = [
          state.appointments,
          state.patientAppointments,
          state.doctorAppointments,
          state.queueAppointments
        ];
        
        updateArrays.forEach(array => {
          const index = array.findIndex(apt => apt.id === updatedAppointment.id);
          if (index !== -1) {
            array[index] = updatedAppointment;
          }
        });
        
        if (state.currentAppointment?.id === updatedAppointment.id) {
          state.currentAppointment = updatedAppointment;
        }
      })
      .addCase(updateAppointmentStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(updateAppointment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAppointment.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedAppointment = action.payload;
        
        const updateArrays = [
          state.appointments,
          state.patientAppointments,
          state.doctorAppointments,
          state.queueAppointments
        ];
        
        updateArrays.forEach(array => {
          const index = array.findIndex(apt => apt.id === updatedAppointment.id);
          if (index !== -1) {
            array[index] = updatedAppointment;
          }
        });
        
        if (state.currentAppointment?.id === updatedAppointment.id) {
          state.currentAppointment = updatedAppointment;
        }
      })
      .addCase(updateAppointment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(deleteAppointment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteAppointment.fulfilled, (state, action) => {
        state.isLoading = false;
        const deletedId = action.payload;
        
        state.appointments = state.appointments.filter(apt => apt.id !== deletedId);
        state.patientAppointments = state.patientAppointments.filter(apt => apt.id !== deletedId);
        state.doctorAppointments = state.doctorAppointments.filter(apt => apt.id !== deletedId);
        state.queueAppointments = state.queueAppointments.filter(apt => apt.id !== deletedId);
        
        if (state.currentAppointment?.id === deletedId) {
          state.currentAppointment = null;
        }
      })
      .addCase(deleteAppointment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getCurrentQueueNumber.fulfilled, (state, action) => {
        state.currentQueueNumber = action.payload;
      })
      
      .addCase(advanceQueue.fulfilled, (state) => {
        state.currentQueueNumber += 1;
      })

      .addCase(getAvailableTimes.pending, (state) => {
        state.error = null;
      })
      .addCase(getAvailableTimes.fulfilled, (state, action: PayloadAction<string[]>) => {
        state.availableTimes = action.payload;
      })
      .addCase(getAvailableTimes.rejected, (state, action) => {
        state.error = action.payload as string;
        state.availableTimes = [];
      })

      .addCase(getPatientQueueStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(getPatientQueueStatus.fulfilled, (state, action) => {
        state.queueStatus = action.payload;
      })
      .addCase(getPatientQueueStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      .addCase(refreshWaitTime.fulfilled, (state, action) => {
        const updatedAppointment = action.payload;

        if (state.queueStatus?.appointment.id === updatedAppointment.id) {
          state.queueStatus.appointment = updatedAppointment;
        }

        const updateArrays = [
          state.appointments,
          state.patientAppointments,
          state.doctorAppointments,
          state.queueAppointments
        ];

        updateArrays.forEach(array => {
          const index = array.findIndex(apt => apt.id === updatedAppointment.id);
          if (index !== -1) {
            array[index] = updatedAppointment;
          }
        });
      })
      .addCase(confirmAppointmentPayment.pending, (state) => {
          state.isLoading = true;
          state.error = null;
      })
.addCase(confirmAppointmentPayment.fulfilled, (state, action) => {

  const updatedAppointment = action.payload;
  const updateArrays = [
    state.appointments,
    state.patientAppointments,
    state.doctorAppointments,
    state.queueAppointments
  ];

  updateArrays.forEach(array => {
    const index = array.findIndex(apt => apt.id === updatedAppointment.id);
    if (index !== -1) {
      array[index] = updatedAppointment;
    }
  });

  if (state.currentAppointment?.id === updatedAppointment.id) {
    state.currentAppointment = updatedAppointment;
  }
})

  .addCase(confirmAppointmentPayment.rejected, (state, action) => {
    state.isLoading = false;
    state.error = action.payload as string;
  });
    }
});

export const { 
  clearError, 
  clearAppointments, 
  setCurrentAppointment, 
  clearCurrentAppointment,
  clearWaitTimePrediction,
  clearQueueStatus,
  setAvailableTimes
} = appointmentSlice.actions;

export default appointmentSlice.reducer;