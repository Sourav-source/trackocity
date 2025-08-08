import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    showAdBreakdown: false,
    showCustomerPath: false,
    data_level: null,
    click_id: null,
    click_name: null
}

const adBreakdownSlice = createSlice({
    name: 'adBreakdown',
    initialState,
    reducers: {
        openAdBreakdown: (state, action) => {
            if (typeof (action.payload.showAdBreakdown) === "string") {
                state.showAdBreakdown = action.payload.showAdBreakdown
                state.data_level = action.payload.data_level
                state.click_id = action.payload.click_id
                state.click_name = action.payload.name
            }
        },
        closeAdBreakDown: (state) => {
            state.showAdBreakdown = false
            state.data_level = null
            state.click_id = null
            state.click_name = null
        },
        openCustomerPath: (state, action) => {
            state.showCustomerPath = true
        },
        closeCustomerPath: (state) => {
            state.showCustomerPath = false
        }
    }
})

export const { openAdBreakdown, closeAdBreakDown, openCustomerPath, closeCustomerPath } = adBreakdownSlice.actions;
export default adBreakdownSlice.reducer;