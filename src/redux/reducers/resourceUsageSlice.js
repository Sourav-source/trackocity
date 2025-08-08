import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { resourceUseage } from '../../services/api/resourceApis';

// Async thunk for fetching resource usage data
export const fetchResourceUsage = createAsyncThunk(
    'resourceUsage/fetchResourceUsage',
    async (_, { rejectWithValue }) => {
        try {
            const response = await resourceUseage();
            return {
                name: response.name,
                message: response.message,
                data: response.data,
                status: response.status,
                statusText: response.statusText
            };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);;

// Initial state
const initialState = {
    data: null,
    isLoading: false,
    error: null,
};

// Create the slice
const resourceUsageSlice = createSlice({
    name: 'resourceUsage',
    initialState,
    reducers: {

    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchResourceUsage.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchResourceUsage.fulfilled, (state, action) => {
                state.isLoading = false;
                state.data = action.payload;
            })
            .addCase(fetchResourceUsage.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    }
});

// Export actions
// export const {  } = resourceUsageSlice.actions;


// Export reducer
export default resourceUsageSlice.reducer;