import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getTrafficSource } from "../../services/api/tableDataApis";
import { set } from "lodash";

const initialState = {
  trafficSource: "Facebook",
  trafficSourceMap: "All",
  trafficSourceSalesJourney: "All",
  salesFilterText: "",
  salesFilterType: null,
  isFetching: false,
  isError: false,
  error: null,
  allTrafficeSource: null,
  selectedRegion: "All",
  allRegions: null,
  reportingFBLonlyAccess: true
};

export const fetchTrafficSources = createAsyncThunk(
  "source/fetchTrafficSources",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getTrafficSource();
      if (response.status === 200) {
        return response.data;
      }
      // else throw new Error("Failed to fetch attribute report data");
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed"
      );
    }
  }
);

const trafficSourceSlice = createSlice({
  name: "trafficSource",
  initialState,
  reducers: {
    setSalesFilterText(state, action) {
      state.salesFilterText = action.payload;
    },
    setSalesFilterType(state, action) {
      state.salesFilterType = action.payload;
    },
    resetSalesFilters: (state) => {
      state.salesFilterText = "";
      state.salesFilterType = null;
      state.trafficSourceSalesJourney = "All";
    },
    setTrafficSource(state, action) {
      state.trafficSource = action.payload;
      const knownSources = ["linkedin", "google", "facebook"];
      state.reportingFBLonlyAccess = knownSources.includes(action.payload?.toLowerCase());
    },
    setTrafficSourceMap(state, action) {
      state.trafficSourceMap = action.payload;
    },
    setTrafficSourceSalesJourney(state, action) {
      state.trafficSourceSalesJourney = action.payload;
    },
    setSelectedRegion(state, action) {
      state.selectedRegion = action.payload;
    },
    setAllRegions(state, action) {
      state.allRegions = action.payload;
    },
  },
  extraReducers: {
    [fetchTrafficSources.pending]: (state) => {
      state.isFetching = true;
      // state.isError = false;
    },
    [fetchTrafficSources.fulfilled]: (state, { payload }) => {
      state.isFetching = false;
      state.isError = false;
      state.allTrafficeSource = payload;
      state.error = null;
    },
    [fetchTrafficSources.rejected]: (state, { payload }) => {
      state.isFetching = false;
      state.isError = true;
      state.error = payload;
    },
  },
});

export const {
  setSalesFilterText,
  setSalesFilterType,
  resetSalesFilters,
  setTrafficSource,
  setTrafficSourceMap,
  setTrafficSourceSalesJourney,
  setAllRegions,
  setSelectedRegion,
} = trafficSourceSlice.actions;

export default trafficSourceSlice.reducer;
