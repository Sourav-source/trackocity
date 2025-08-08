import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getInteration } from "../../services/api/saleInteractionApis";

const initialState = {
  journey: false,
  data: null,
  isFetching: false,
  isError: false,
  error: null,
};

export const journeyData = createAsyncThunk(
  "journeyData/getJourneyData",
  async (values, { rejectWithValue }) => {
    try {
      const response = await getInteration(values);
      if (response.status === 200) {
        console.log(response);
        return response.data; // return data on success
      }
      throw new Error("Failed to fetch data");
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch journey data");
    }
  }
);

const journeySlice = createSlice({
  name: "journey",
  initialState,
  reducers: {
    setJourneys(state, action) {
      state.journey = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(journeyData.pending, (state) => {
        state.isFetching = true;
        state.isError = false;
      })
      .addCase(journeyData.fulfilled, (state, { payload }) => {
        state.isFetching = false;
        state.isError = false;
        state.data = payload;
        state.error = null;
      })
      .addCase(journeyData.rejected, (state, { payload }) => {
        state.isFetching = false;
        state.isError = true;
        state.error = payload;
      });
  },
});

export const { setJourneys } = journeySlice.actions;
export default journeySlice.reducer;
