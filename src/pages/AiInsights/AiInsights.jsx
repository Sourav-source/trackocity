
import { useQuery } from '@tanstack/react-query';
import { getDailyInsight } from '../../services/api/dashboardApis';
import './AiInsights.css'

import FeatureAccessHoc from '../../components/FeatureAccess/FeatureAccessHoc';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'
import Loader from '../../components/loadingComponent/Loader';
import Header from '../../components/CommonPageHeader/Header';


const DailyAIInsights = () => {

    const { data: dailyInsightData, isFetching: isFetchingInsight, error } = useQuery({
        queryKey: ['dailyInsightData'],
        queryFn: async () => {
            const response = await getDailyInsight();
            return response.data?.[0] ? response.data?.[0] : response.data
        },
        staleTime: 1000 * 60 * 15, // 15 minutes
        gcTime: 1000 * 60 * 15,    // 15 minutes
        refetchOnWindowFocus: false,
        refetchOnMount: true,
    });

    const { result: markdownData, dated } = dailyInsightData || {};

    function formatDate(dateStr) {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        const date = new Date(dateStr || yesterday);

        const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
        const day = String(date.getDate()).padStart(2, '0');
        const month = date.toLocaleDateString('en-US', { month: 'short' });
        const year = date.getFullYear();

        return `${weekday}, ${day} ${month} ${year}`;
    }

    return (
        <div className="daily-ai-insights dashboard-root">
            <div className="layout-container">
                <div className="main-content">
                    {/* Header Section */}

                    <Header
                        title={
                            <div>
                                <h1 className="profile-heading">Daily AI Insights </h1>
                                <span className="page-subtitle">Generated  for {formatDate(dated)}</span>
                            </div>
                        }
                    />



                    {isFetchingInsight ?
                        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Loader />
                        </div>
                        : (dailyInsightData?.length === 0) ? <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            Looks like there’s nothing here yet.
                        </div>
                            : error ? <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                Oops! An error occurred. Please try again later
                            </div>
                                : <div className=" content-area markdown-content-area">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdownData}</ReactMarkdown>
                                </div>
                    }
                </div>
            </div>
        </div>
    );
}


// for checking if user plan has access to this page or not
const DASHBOARD_AI_INSIGHTS = FeatureAccessHoc(
    DailyAIInsights,
    "DASHBOARD_AI_INSIGHTS"
);

export default DASHBOARD_AI_INSIGHTS;