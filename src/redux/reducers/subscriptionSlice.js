/**
 * IMPORTANT:
 *
 * 1. All pages that appear in the sidebar must be included in both the FEATURES array 
 *    and the PLAN_FEATURES array accordingly.
 *
 * 2. All page names must be written in UPPERCASE.
 *
 * 3. When adding a subpage, concatenate the subpage name with its parent page name 
 *    using an underscore (_).
 *    Example: If "Demographics" is a subpage of "Dashboard", name it as:
 *    DASHBOARD_DEMOGRAPHICS
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';


export const FEATURES = [
    // features
    "CUSTOMER_JOURNEY",
    "SALES_REPORT",
    "REPORTING_FILTER",
    "CUSTOM_METRIC",
    "AI_ASSISTANCE",
    "ADS_CHANNEL",
    "REPORTING_ADBREAKDOWN",



    // pages
    "CREATIVES",
    "BEHAVIOUR",
    "SETTINGS",
    "DASHBOARD",
    "REPORTING",
    "INTEGRATION",

    //subpages
    "DASHBOARD_DEMOGRAPHICS",
    "DASHBOARD_OVERVIEW",
    "CUSTOMER_PATH",
    "DASHBOARD_AI_INSIGHTS"

];


// Plan-specific configurations (for non-boolean features)
export const PLAN_CONFIGS = {
    STARTER: {
        ADS_CHANNEL: 1, // 1 account
        AI_ASSISTANCE: 0 // No AI queries per day
    },
    BASIC: {
        ADS_CHANNEL: 1, // 1 account
        AI_ASSISTANCE: 3 // 3 AI queries per day
    },
    STANDARD: {
        ADS_CHANNEL: 3, // 3 accounts
        AI_ASSISTANCE: 10 // 10 AI queries per day
    },
    PRO: {
        ADS_CHANNEL: 3, // 3 accounts
        AI_ASSISTANCE: 25 // 25 AI queries per day
    },
    CUSTOM: {
        ADS_CHANNEL: 3, // 3 accounts
        AI_ASSISTANCE: Infinity // Unlimited AI queries per day
    }
};

// Define plan feature mappings
export const PLAN_FEATURES = {
    STARTER: [
        //features
        "DASHBOARD",
        "REPORTING",
        "INTEGRATION",

        // sub_pages
        "DASHBOARD_OVERVIEW",

    ],
    BASIC: [
        //features
        "CUSTOMER_JOURNEY",
        "SALES_REPORT",
        "REPORTING_FILTER",
        "CUSTOM_METRIC",
        "REPORTING_ADBREAKDOWN",

        // pages
        "DASHBOARD",
        "REPORTING",
        "INTEGRATION",

        //sub-pages
        "DASHBOARD_OVERVIEW",

    ],
    STANDARD: [
        //features
        "CUSTOMER_JOURNEY",
        "SALES_REPORT",
        "REPORTING_FILTER",
        "CUSTOM_METRIC",
        "REPORTING_ADBREAKDOWN",

        // pages
        "CREATIVES",
        "BEHAVIOUR",
        "SETTINGS",
        "DASHBOARD",
        "REPORTING",
        "INTEGRATION",

        //sub-pages
        "DASHBOARD_OVERVIEW",
        "DASHBOARD_AI_INSIGHTS",
    ],
    PRO: [
        //features
        "CUSTOMER_JOURNEY",
        "SALES_REPORT",
        "REPORTING_FILTER",
        "CUSTOM_METRIC",
        "CUSTOMER_PATH",
        "REPORTING_ADBREAKDOWN",

        //pages
        "CREATIVES",
        "BEHAVIOUR",
        "SETTINGS",
        "DASHBOARD",
        "REPORTING",
        "INTEGRATION",

        // //sub-pages
        "DASHBOARD_OVERVIEW",
        "DASHBOARD_DEMOGRAPHICS",
        "DASHBOARD_AI_INSIGHTS"

    ],
    CUSTOM: [
        //features
        "CUSTOMER_JOURNEY",
        "SALES_REPORT",
        "REPORTING_FILTER",
        "CUSTOM_METRIC",
        "CUSTOMER_PATH",
        "REPORTING_ADBREAKDOWN",

        //pages
        "CREATIVES",
        "BEHAVIOUR",
        "SETTINGS",
        "DASHBOARD",
        "REPORTING",
        "INTEGRATION",

        //subpages
        "DASHBOARD_DEMOGRAPHICS",
        "DASHBOARD_OVERVIEW",
        "DASHBOARD_AI_INSIGHTS",
    ]
};




const PlanIds = { 0: "STARTER", 1: "BASIC", 2: "STANDARD", 3: "PRO", 4: "CUSTOM" }

// Subscription slice
const subscriptionSlice = createSlice({
    name: 'subscription',
    initialState: {
        currentPlan: null, // Default plan
        availableFeatures: PLAN_FEATURES?.STARTER, // Default to basic features
        planConfig: PLAN_CONFIGS?.STARTER, // Plan-specific configurations
        isLoading: false,
        error: null
    },
    reducers: {
        updatePlan: (state, action) => {
            if (action.payload?.planId?.toString()) {
                const relatedPlan = PlanIds[action.payload.planId]
                if (relatedPlan) {
                    state.currentPlan = relatedPlan;
                    state.availableFeatures = PLAN_FEATURES[relatedPlan] || [];
                    state.planConfig = PLAN_CONFIGS[relatedPlan] || {};
                }
            }
        }
    },
});

export const { updatePlan } = subscriptionSlice.actions;

// Selectors
export const selectCurrentPlan = (state) => state.subscription.currentPlan;
export const selectAvailableFeatures = (state) => state.subscription.availableFeatures;
export const selectPlanConfig = (state) => state.subscription.planConfig;
export const selectHasFeatureAccess = (state, featureId) =>
    state.subscription.availableFeatures.includes(featureId);
export const selectFeatureConfig = (state, featureId) =>
    state.subscription.planConfig[featureId];

export default subscriptionSlice.reducer;