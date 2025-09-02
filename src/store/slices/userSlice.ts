import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { userService } from '../../services/userService';
import { UserDTO, CreateUserRequest, UpdatePasswordRequest, UserRoleEnum } from '../../types';

interface UserState {
  users: UserDTO[];
  currentUser: UserDTO | null;
  patients: UserDTO[];
  doctors: UserDTO[];
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  users: [],
  currentUser: null,
  patients: [],
  doctors: [],
  isLoading: false,
  error: null,
};

export const createUser = createAsyncThunk(
  'user/create',
  async (userData: CreateUserRequest, { rejectWithValue }) => {
    try {
      return await userService.create(userData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to create user';
      return rejectWithValue(message);
    }
  }
);

export const getUserById = createAsyncThunk(
  'user/getById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await userService.getById(id);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get user';
      return rejectWithValue(message);
    }
  }
);

export const getUserByEmail = createAsyncThunk(
  'user/getByEmail',
  async (email: string, { rejectWithValue }) => {
    try {
      return await userService.getByEmail(email);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get user';
      return rejectWithValue(message);
    }
  }
);

export const getAllUsers = createAsyncThunk(
  'user/getAll',
  async (role: UserRoleEnum, { rejectWithValue }) => {
    try {
      return await userService.getAll(role);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get users';
      return rejectWithValue(message);
    }
  }
);

export const getAllPatients = createAsyncThunk(
  'user/getAllPatients',
  async (_, { rejectWithValue }) => {
    try {
      return await userService.getAllPatients();
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get patients';
      return rejectWithValue(message);
    }
  }
);

export const getAllDoctors = createAsyncThunk(
  'user/getAllDoctors',
  async (_, { rejectWithValue }) => {
    try {
      return await userService.getAllDoctors();
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to get doctors';
      return rejectWithValue(message);
    }
  }
);

export const updateUser = createAsyncThunk(
  'user/update',
  async ({ id, userData }: { id: number; userData: UserDTO }, { rejectWithValue }) => {
    try {
      return await userService.update(id, userData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update user';
      return rejectWithValue(message);
    }
  }
);

export const updatePassword = createAsyncThunk(
  'user/updatePassword',
  async ({ id, passwordData }: { id: number; passwordData: UpdatePasswordRequest }, { rejectWithValue }) => {
    try {
      return await userService.updatePassword(id, passwordData);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update password';
      return rejectWithValue(message);
    }
  }
);

export const deleteUser = createAsyncThunk(
  'user/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await userService.delete(id);
      return id;
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to delete user';
      return rejectWithValue(message);
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearUsers: (state) => {
      state.users = [];
      state.patients = [];
      state.doctors = [];
    },
    setCurrentUser: (state, action: PayloadAction<UserDTO>) => {
      state.currentUser = action.payload;
    },
    clearCurrentUser: (state) => {
      state.currentUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users.push(action.payload);
        if (action.payload.role === UserRoleEnum.PATIENT) {
          state.patients.push(action.payload);
        } else if (action.payload.role === UserRoleEnum.DOCTOR) {
          state.doctors.push(action.payload);
        }
      })
      .addCase(createUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(getUserById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload;
      })
      .addCase(getUserById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(getUserByEmail.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserByEmail.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload;
      })
      .addCase(getUserByEmail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(getAllUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload;
      })
      .addCase(getAllUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(getAllPatients.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllPatients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.patients = action.payload;
      })
      .addCase(getAllPatients.rejected, (state, action) => {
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
      .addCase(updateUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedUser = action.payload;

        const userIndex = state.users.findIndex(user => user.id === updatedUser.id);
        if (userIndex !== -1) {
          state.users[userIndex] = updatedUser;
        }

        const patientIndex = state.patients.findIndex(user => user.id === updatedUser.id);
        if (patientIndex !== -1) {
          if (updatedUser.role === UserRoleEnum.PATIENT) {
            state.patients[patientIndex] = updatedUser;
          } else {
            state.patients.splice(patientIndex, 1);
          }
        }

        const doctorIndex = state.doctors.findIndex(user => user.id === updatedUser.id);
        if (doctorIndex !== -1) {
          if (updatedUser.role === UserRoleEnum.DOCTOR) {
            state.doctors[doctorIndex] = updatedUser;
          } else {
            state.doctors.splice(doctorIndex, 1);
          }
        }

        if (updatedUser.role === UserRoleEnum.PATIENT && patientIndex === -1) {
          state.patients.push(updatedUser);
        } else if (updatedUser.role === UserRoleEnum.DOCTOR && doctorIndex === -1) {
          state.doctors.push(updatedUser);
        }

        if (state.currentUser?.id === updatedUser.id) {
          state.currentUser = updatedUser;
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updatePassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedUser = action.payload;

        if (state.currentUser?.id === updatedUser.id) {
          state.currentUser = updatedUser;
        }
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.isLoading = false;
        const deletedUserId = action.payload;

        state.users = state.users.filter(user => user.id !== deletedUserId);
        state.patients = state.patients.filter(user => user.id !== deletedUserId);
        state.doctors = state.doctors.filter(user => user.id !== deletedUserId);

        if (state.currentUser?.id === deletedUserId) {
          state.currentUser = null;
        }
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearUsers, setCurrentUser, clearCurrentUser } = userSlice.actions;
export default userSlice.reducer;
