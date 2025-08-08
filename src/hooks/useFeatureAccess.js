// hooks/useFeatureAccess.js
import { useSelector } from 'react-redux';
import {
    selectCurrentPlan,
    selectAvailableFeatures,
    selectPlanConfig,
    FEATURES,
    PLAN_FEATURES,
} from '../redux/reducers/subscriptionSlice';


export const useFeatureAccess = () => {
    const currentPlan = useSelector(selectCurrentPlan);
    const availableFeatures = useSelector(selectAvailableFeatures);
    const planConfig = useSelector(selectPlanConfig);

    // Check if a feature is available
    const hasAccess = (featureId) => {
        if (!FEATURES.includes(featureId)) {
            throw Error(`Invalid Feature ${featureId} In Subscription `)
        }
        return availableFeatures.includes(featureId);
    };



    // Get specific limit for a feature (like AI query limit)
    const getFeatureLimit = (featureId) => {
        if (!FEATURES.includes(featureId)) {
            throw Error(`Invalid Feature ${featureId} In Subscription `)
        }
        return planConfig[featureId]
    };


    // Get recommended upgrade plan for a specific feature
    const getRecommendedUpgradePlan = (featureId) => {
        const planOrder = ['STARTER', 'BASIC', 'STANDARD', 'PRO', 'CUSTOM'];
        const currentPlanIndex = planOrder.indexOf(currentPlan);

        // Find the next higher plan that has the feature
        for (let i = currentPlanIndex + 1; i < planOrder.length; i++) {
            const planName = planOrder[i];
            if (PLAN_FEATURES[planName]?.includes(featureId)) {
                return planName;
            }
        }

        return null;
    };

    return {
        hasAccess,
        availableFeatures,
        currentPlan,
        FEATURES,
        getFeatureLimit,
        getRecommendedUpgradePlan,

        // Get the minimum plan required for a specific feature
        getMinimumPlanForFeature: (featureId) => {
            const planOrder = ['STARTER', 'BASIC', 'STANDARD', 'PRO', 'CUSTOM'];

            for (const plan of planOrder) {
                if (PLAN_FEATURES[plan]?.includes(featureId)) {
                    return plan;
                }
            }

            return null;
        }
    };
};