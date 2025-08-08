import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getCustomizedColumns } from "../../services/api/tableDataApis";
import { toastSetter } from "../../components/ToastContainer";



//  All Columns
let ALL_COLUMNS = [
    { name: "Spend", field: "Spend" },
    { name: "Revenue", field: "Revenue" },
    { name: "Sales", field: "Sales" },
    { name: "ReportedSale", field: "Reported Sale" },
    { name: "ROAS", field: "ROAS" },
    { name: "Leads", field: "Leads" },
    { name: "CPL", field: "CPL" },
    { name: "CPA", field: "CPA" },
    { name: "ReportedCPA", field: "Reported CPA" },
    { name: "AOV", field: "AOV" },
    { name: "CPM", field: "CPM" },
    { name: "CPC", field: "CPC" },
    { name: "CTR %", field: "CTR %" },
    { name: "CR %", field: "CR %" },
    { name: "nRevenue", field: "nRevenue", formula: "New Customer Revenue", id: "nRevenue" },
    { name: "nSales", field: "nSales", formula: "New Customer Sales", id: "nSales" },
    { name: "nROAS", field: "nROAS", formula: "New Customer ROAS", id: 'nROAS' },
    { name: "nAOV", field: "nAOV", formula: "New Customer AOV", id: 'nAOV' },
    { name: "nCPA", field: "nCPA", formula: "New Customer CPA", id: 'nCPA' },
    { name: "nCPC*", field: "nCPC", formula: "New Customer CPC", id: 'nCPC' },
    { name: "nCR % *", field: "nCR %", formula: "New Customer CR", id: 'nCR' },
    {
        name: "eCPNV*",
        field: "eCPNV",
        formula: "Effective Cost Per New Visit",
        id: "eCPNV"
    },
    {
        name: "New Visits*",
        field: "New Visits",
        formula: "New Website Visitor",
        id: "New_Website_Visitor",
    },
    {
        name: "New Visits* %",
        field: "New Visits %",
        formula: "New Website Visitor %",
        id: "New_Website_Visitor_percent"
    },
    { name: "Profit", field: "Profit" },
    { name: "Gross Margin %", field: "Gross Margin %" },
    { name: "Gross Profit", field: "Gross Profit" },
    { name: "Cancel Order", field: "CancelOrder" },
    { name: "Cancel Revenue", field: "CancelRev" },
    { name: "Impression", field: "Impression" },
    { name: "Clicks", field: "Clicks" },
    { name: "rRevenue", field: "rRevenue" },
    { name: "rSales", field: "rSales" },

];



let RemoveColumns = ["CancelOrder", "CancelRev",
    "CPL", "Leads", "Impression",
    "Impression", "Clicks", "rRevenue", "rSales"
]


// fixed column sequences for view
export const viewFieldMap = {
    newVsreturning: [
        "Impression", "Clicks", "Spend", "New Visits", "New Visits %",
        "nSales", "rSales", "nRevenue", "rRevenue", "nCR %", "nCPC", "nROAS"
    ],
    engagementAndTraffic: [
        "Spend", "Impression", "Clicks", "CTR %",
        "New Visits", "New Visits %", "eCPNV", "CPC", "nCPC"
    ],
    default: [
        "Spend", "Revenue", "Sales", "Reported Sale", "ROAS",
        "CPA", "Reported CPA", "AOV", "CPM", "CPC", "CTR %",
        "CR %", "nRevenue", "nSales", "nROAS", "nAOV", "nCPA",
        "nCPC", "nCR %", "eCPNV", "New Visits", "New Visits %",
        "Profit", "Gross Margin %", "Gross Profit"
    ]
};
export const fixedViews = Object.keys(viewFieldMap)

const initialState = {
    allReportingTableCols: null,
    customizeColumns: null,
    userCustomColumn: [],
    columnConfigs: [],
    updatedCols: null,
    isFetching: false,
    isError: false,
    error: null,
    isColumnsDropdownOpen: false,
    isCustomizedColumnOpened: false,

    //while fetching view column
    views: null,
    currentView: null,
    isFetchingCustomizeColumns: false,
    isCustomizeColumnsError: false,
    view_Columns: {},
    clickedView: null,
};



// Async thunk to fetch customized columns
export const fetchCustomizeColumns = createAsyncThunk(
    "customizeColumns/fetchCustomizeColumnsData",
    async (view_name, { rejectWithValue }) => {
        try {
            const response = await getCustomizedColumns(view_name);
            // if (response.status === 200) return [];
            if (response.status === 200) return response.data;
            throw new Error("Failed to fetch customized columns data.");
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message || "Failed"
            );
        }
    }
);


export const fetchCustomizeColumnsWithViews = createAsyncThunk(
    "customizeColumns/fetchCustomizeColumnsWithViews",
    async (view_name, { rejectWithValue }) => {
        try {
            const response = await getCustomizedColumns(view_name);
            // if (response.status === 200) return [];
            if (response.status === 200) return { key: view_name, columns: response?.data?.data, views: response?.data?.views, custom_columns: response?.data?.custom_columns };
            throw new Error("Failed to fetch customized columns data.");
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message || "Failed"
            );
        }
    }
);

const customizeColumnsSlice = createSlice({
    name: "customizeColumns",
    initialState,
    reducers: {
        // this is adding and removing columns from the customize columns on select
        updateColumn: (state, { payload: field }) => {
            const workspaceId = localStorage.getItem("t_workSpaceId");
            const existingCols = state.updatedCols || state.customizeColumns;
            const colIndex = existingCols.findIndex((col) => col.field === field);
            const isRemovingColumn = colIndex !== -1;

            if (isRemovingColumn) {
                if (existingCols.length <= 5) {
                    toastSetter("error", "Please ensure at least 5 columns are selected.");
                    return;
                }
                state.updatedCols = existingCols.filter((col) => col.field !== field);
            } else {
                const newCol = {
                    field,
                    report: "reporting",
                    seq: existingCols.length,
                    workspace: workspaceId,
                };

                state.updatedCols = [...existingCols, newCol];
            }
        },
        // this is adding and removing columns from the customize columns on select in case of custom column
        updateCustomColumn: (state, { payload: columnInfo }) => {
            let existingCols = state.updatedCols || state.customizeColumns;
            const colIndex = existingCols.findIndex((col) => col?.id === columnInfo?.id);

            const isRemovingColumn = colIndex !== -1;

            if (isRemovingColumn) {
                if (existingCols.length <= 5) {
                    toastSetter("error", "Please ensure at least 5 columns are selected.");
                    return;
                }
                state.updatedCols = existingCols.filter((col) => col?.id !== columnInfo?.id)
            } else {
                const updateArr = state.updatedCols || state.customizeColumns
                //     // Remove the column from its current position and add it to the end
                state.updatedCols = [
                    ...updateArr, // all columns except the one to move
                    { ...columnInfo, seq: existingCols.length }  // the column to move added at the end
                ];

            }
        },

        changeSeq: (state, { payload: newSeq }) => {
            if (Array.isArray(newSeq)) {
                state.updatedCols = newSeq;
            }
        },

        cancelUpdatedSeq: (state) => {
            state.updatedCols = null;
            state.clickedView = null
        },


        // this is for updating value of custom column 
        updateCustomColumnValues: (state, action) => {
            const updatedCol = action.payload
            state.view_Columns = {}
            state.allReportingTableCols = state.allReportingTableCols.map((col) => col.id === updatedCol.id ? { ...updatedCol } : col)
            state.columnConfigs = state.columnConfigs.map((col) => col.id === updatedCol.id ? { ...updatedCol } : col)
        },

        deleteUserCustomColumn: (state, action) => {
            const columnId = action.payload
            const isColumnExist = state.allReportingTableCols?.some((col) => col.id === columnId)
            if (columnId && isColumnExist) {
                state.allReportingTableCols = state.allReportingTableCols.filter((col) => col.id !== columnId)
                state.columnConfigs = state.columnConfigs.filter((col) => col.id !== columnId)
                state.customizeColumns = state.customizeColumns.filter((col) => col.id !== columnId)
            }
        },
        updateIsColumnsDropdownOpen: (state, action) => {
            const value = action.payload
            if (typeof value === 'boolean') {
                state.isColumnsDropdownOpen = value
                // state.isColumnsDropdownOpen = !state.isColumnsDropdownOpen
            }
        },
        updateisCustomizedColumnOpened: (state) => {
            state.isCustomizedColumnOpened = !state.isCustomizedColumnOpened
            if (state.columnConfigs) {
                state.customizeColumns = state.columnConfigs
            }
        },
        updateCurrentView: (state, action) => {
            const { viewName, view_Columns } = action.payload;
            if (fixedViews.includes(viewName)) {
                state.currentView = viewName;
                const fieldsToShow = viewFieldMap[viewName] || [];
                state.columnConfigs = ALL_COLUMNS.filter(col => fieldsToShow.includes(col.field));
                state.updatedCols = null
                state.clickedView = null
            } else if (viewName && Object.keys(state.view_Columns)?.includes(viewName)) {
                state.currentView = viewName;
                const fieldsToShow = view_Columns[viewName]
                state.customizeColumns = [...ALL_COLUMNS.filter(col =>
                    fieldsToShow.some(c => c.field === col.field)
                ), ...fieldsToShow.filter((col) => col.isCustomColumn)]
                state.updatedCols = null
            }
        },
        updateClickedView: (state, action) => {
            const { viewName, view_Columns } = action.payload;

            if (viewName && Object.keys(state.view_Columns)?.includes(viewName)) {
                state.clickedView = viewName
                const fieldsToShow = view_Columns[viewName]
                state.customizeColumns = fieldsToShow
                state.updatedCols = null
            }
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCustomizeColumns.pending, (state) => {
                state.allReportingTableCols = ALL_COLUMNS;
                state.isFetching = true;
                state.isError = false;
            })
            .addCase(fetchCustomizeColumns.fulfilled, (state, { payload: columnsData }) => {
                //extracting columns from data 
                const payload = columnsData?.data
                const views = columnsData?.views
                const custom_columns = columnsData?.custom_columns || []
                state.isFetching = false;
                state.isError = false;
                state.views = views.filter((viewName) => !fixedViews.includes(viewName))
                state.currentView = columnsData?.current_view;

                const columns = Array.isArray(payload) && payload.length > 0
                    ? payload.filter(col => ALL_COLUMNS.some(allCol => allCol.field === col.field) || col.isCustomColumn).sort((a, b) => a?.seq - b?.seq)
                    : ALL_COLUMNS.filter((item) => !RemoveColumns.includes(item.field));

                state.customizeColumns = columns;

                state.allReportingTableCols = [
                    ...state.allReportingTableCols,
                    ...custom_columns
                        .filter(
                            (col) =>
                                !state.allReportingTableCols.some((existing) => existing.id === col.id)
                        )
                ];

                state.columnConfigs = columns.map((col) =>
                    ALL_COLUMNS.find((item) => item.field === col.field) || col
                );
                if (state.clickedView !== null) {
                    state.view_Columns = { ...state.view_Columns, [state.clickedView]: state.columnConfigs };
                }
                state.updatedCols = null
                state.error = null;
                state.clickedView = null
            })
            .addCase(fetchCustomizeColumns.rejected, (state, { payload }) => {
                state.columnConfigs = ALL_COLUMNS;
                state.customizeColumns = ALL_COLUMNS
                state.isFetching = false;
                state.isError = true;
                state.error = payload;
            })
            .addCase(fetchCustomizeColumnsWithViews.pending, (state) => {
                state.isFetchingCustomizeColumns = true;
                state.isCustomizeColumnsError = false;
                state.customizeColumnsError = null;
            })
            .addCase(fetchCustomizeColumnsWithViews.fulfilled, (state, action) => {
                state.isFetchingCustomizeColumns = false;
                const { key, columns, views, custom_columns } = action.payload
                const customCols = custom_columns || []
                state.view_Columns = { ...state.view_Columns, [key]: columns };
                state.views = views.filter((viewName) => !fixedViews.includes(viewName))
                state.customizeColumns = columns?.sort((a, b) => a?.seq - b?.seq)
                state.allReportingTableCols = [
                    ...state.allReportingTableCols,
                    ...customCols
                        .filter(
                            (col) =>
                                !state.allReportingTableCols.some((existing) => existing.id === col.id)
                        )
                ];

                if (!fixedViews.includes(key)) {
                    state.clickedView = key
                }
                state.updatedCols = null
            })
            .addCase(fetchCustomizeColumnsWithViews.rejected, (state, action) => {
                state.isFetchingCustomizeColumns = false;
                state.isCustomizeColumnsError = true;
                state.customizeColumnsError = action.payload;
            });
    },
});

export const {
    updateColumn,
    changeSeq,
    cancelUpdatedSeq,
    deleteUserCustomColumn,
    updateCustomColumn,
    updateCustomColumnValues,
    updateIsColumnsDropdownOpen,
    updateisCustomizedColumnOpened,
    updateCurrentView,
    updateClickedView
} = customizeColumnsSlice.actions;
export default customizeColumnsSlice.reducer;

