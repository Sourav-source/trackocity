import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getTableData } from "../../services/api/tableDataApis";
import { setJourney } from "./graphDataSlice";

const persistedToggleState = JSON.parse(localStorage.getItem("toggleState"))
  ? JSON.parse(localStorage.getItem("toggleState"))
  : false;

// Load persisted data from localStorage
const persistedSelectedTableProducts = JSON.parse(
  localStorage.getItem("selectedTableProducts")
)
  ? JSON.parse(localStorage.getItem("selectedTableProducts"))
  : null;

console.log(persistedSelectedTableProducts, "persistedSelectedTableProducts");

const initialState = {
  tableData: null,
  toggleState: persistedToggleState || false,
  selectedTableProducts: persistedSelectedTableProducts || null,
  isLeadClick: false,
  selectedAdList: "campaign",
  filterText: "",
  clickHandling: "paid",
  windowAttribution: "null",
  journeyView: "sales",
  expandedByPosition: {},
  isFetching: false,
  isError: false,
  error: null,
};

export const fetchTableData = createAsyncThunk(
  "tableData/fetchTableData",
  async (values, { rejectWithValue }) => {
    try {
      const response = await getTableData(values);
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

export const tableDataSlice = createSlice({
  name: "tableData",
  initialState,
  reducers: {
    setSelectedTableProducts: (state, action) => {
      state.selectedTableProducts = action.payload;
    },
    setSelectedAdList: (state, action) => {
      state.selectedAdList = action.payload;
    },
    setFilterText: (state, action) => {
      state.filterText = action.payload;
    },
    setClickHandling: (state, action) => {
      state.clickHandling = action.payload;
    },
    setWindowAttribution: (state, action) => {
      state.windowAttribution = action.payload;
    },
    setJourneyView: (state, action) => {
      state.journeyView = action.payload;
    },
    // Update this reducer to accept and use the provided value
    updateToggleState: (state, action) => {
      // Use the payload value if provided, otherwise toggle
      state.toggleState =
        action.payload !== undefined ? action.payload : !state.toggleState;
      localStorage.setItem("toggleState", JSON.stringify(state.toggleState));
    },
    setIsLeadClick: (state, action) => {
      if (typeof action.payload === "boolean") {
        state.isLeadClick = action.payload;
      }
    },
    setExpandedByPosition: (state, action) => {
      state.expandedByPosition = action.payload;
    },
  },
  extraReducers: {
    [fetchTableData.pending]: (state) => {
      state.isFetching = true;
      state.isError = false;
    },
    [fetchTableData.fulfilled]: (state, { payload }) => {
      console.log(payload);
      state.isFetching = false;
      state.isError = false;
      state.tableData = payload;
      state.error = null;
    },
    [fetchTableData.rejected]: (state, { payload }) => {
      console.log(payload);
      state.isFetching = false;
      state.isError = true;
      state.error = payload;
    },
  },
});

export const {
  setSelectedTableProducts,
  updateToggleState,
  setIsLeadClick,
  setFilterText,
  setSelectedAdList,
  setClickHandling,
  setWindowAttribution,
  setJourneyView,
  setExpandedByPosition,
} = tableDataSlice.actions;

export default tableDataSlice.reducer;
