import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getCreativeTableData } from "../../services/api/creativeTableApis";

const initialState = {
    tableCompareData: null,
    isFetching: false,
    isError: false,
    error: null,
};

export const creativeCompareTableData = createAsyncThunk(
    "creativeTableDataCompare/getCreativeTableData",
    async (values, { rejectWithValue }) => {
        try {
            const response = await getCreativeTableData(values);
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



export const creativeTableCompareData = createSlice({
    name: "tableCompareData",
    initialState,
    reducers: {

        clearCreativeTableCompareData: (state) => {
            state.tableCompareData = null;
        }

    },
    extraReducers: {
        [creativeCompareTableData.pending]: (state) => {
            state.isFetching = true;
            state.isError = false;
        },
        [creativeCompareTableData.fulfilled]: (state, { payload }) => {
            state.isFetching = false;
            state.isError = false;
            state.tableCompareData = payload;
            state.error = null;
        },
        [creativeCompareTableData.rejected]: (state, { payload }) => {
            state.isFetching = false;
            state.isError = true;
            state.error = payload;
        },
    },
});
export const { clearCreativeTableCompareData } = creativeTableCompareData.actions;
export default creativeTableCompareData.reducer;
