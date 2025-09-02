import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { doctorService } from '../../services/doctorService';
import { DoctorDTO, CreateDoctorRequest } from '../../types';

interface DoctorState {
  doctors: DoctorDTO[];
  currentDoctor: DoctorDTO | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: DoctorState = {
  doctors: [],
  currentDoctor: null,
  isLoading: false,
  error: null,
};

export const createDoctor = createAsyncThunk(
  'doctor/create',
  async (doctorData: CreateDoctorRequest, { rejectWithValue }) => {
    try {
      return await doctorService.create(doctorData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to create doctor';
      return rejectWithValue(message);
    }
  }
);

export const getDoctorById = createAsyncThunk(
  'doctor/getById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await doctorService.getById(id);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get doctor';
      return rejectWithValue(message);
    }
  }
);

export const getDoctorByUserId = createAsyncThunk(
  'doctor/getByUserId',
  async (userId: number, { rejectWithValue }) => {
    try {
      return await doctorService.findByUserId(userId);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get doctor by user ID';
      return rejectWithValue(message);
    }
  }
);

export const getAllDoctors = createAsyncThunk(
  'doctor/getAll',
  async (_, { rejectWithValue }) => {
    try {
      return await doctorService.getAll();
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get doctors';
      return rejectWithValue(message);
    }
  }
);

export const updateDoctor = createAsyncThunk(
  'doctor/update',
  async ({ id, doctorData }: { id: number; doctorData: CreateDoctorRequest }, { rejectWithValue }) => {
    try {
      return await doctorService.update(id, doctorData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update doctor';
      return rejectWithValue(message);
    }
  }
);

export const deleteDoctor = createAsyncThunk(
  'doctor/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await doctorService.delete(id);
      return id;
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to delete doctor';
      return rejectWithValue(message);
    }
  }
);

const doctorSlice = createSlice({
  name: 'doctor',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearDoctors: (state) => {
      state.doctors = [];
    },
    setCurrentDoctor: (state, action: PayloadAction<DoctorDTO>) => {
      state.currentDoctor = action.payload;
    },
    clearCurrentDoctor: (state) => {
      state.currentDoctor = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createDoctor.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createDoctor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.doctors.push(action.payload);
      })
      .addCase(createDoctor.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getDoctorById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDoctorById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentDoctor = action.payload;
      })
      .addCase(getDoctorById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getDoctorByUserId.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDoctorByUserId.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentDoctor = action.payload;
      })
      .addCase(getDoctorByUserId.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(getAllDoctors.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllDoctors.fulfilled, (state, action) => {
        state.isLoading = false;
        state.doctors = action.payload;
      })
      .addCase(getAllDoctors.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateDoctor.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateDoctor.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedDoctor = action.payload;
        
        const index = state.doctors.findIndex(doc => doc.id === updatedDoctor.id);
        if (index !== -1) {
          state.doctors[index] = updatedDoctor;
        }
        
        if (state.currentDoctor?.id === updatedDoctor.id) {
          state.currentDoctor = updatedDoctor;
        }
      })
      .addCase(updateDoctor.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(deleteDoctor.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteDoctor.fulfilled, (state, action) => {
        state.isLoading = false;
        const deletedId = action.payload;
        
        state.doctors = state.doctors.filter(doc => doc.id !== deletedId);
        
        if (state.currentDoctor?.id === deletedId) {
          state.currentDoctor = null;
        }
      })
      .addCase(deleteDoctor.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  clearDoctors, 
  setCurrentDoctor, 
  clearCurrentDoctor 
} = doctorSlice.actions;

export default doctorSlice.reducer;