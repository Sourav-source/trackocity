import { useDispatch, useSelector } from 'react-redux';
import { toggleBot } from '../../redux/reducers/chatBotSlice';
import useAiBot from '../../hooks/useAiBot';
import { TableAiIcon } from '../../assets';
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toastSetter } from '../ToastContainer';


function filterNestedFields(obj, fieldsToRemove) {
    if (Array.isArray(obj)) {
        return obj.map(item => filterNestedFields(item, fieldsToRemove));
    } else if (obj && typeof obj === 'object') {
        const filtered = {};
        for (const [key, value] of Object.entries(obj)) {
            if (!fieldsToRemove.includes(key)) {
                filtered[key] = filterNestedFields(value, fieldsToRemove);
            }
        }
        return filtered;
    }
    return obj;
}



const TableHoverBtn = ({ tableLevel, row }) => {

    const isTrafficSourceLevel = tableLevel === "trafficLevel"

    const onTableColStyle = {
        position: "absolute",
        background: 'none',
        zIndex: '9',
        left: isTrafficSourceLevel ? '-25px' : '-38px',
        top: '-16px',
        padding: '8px',
        // background: 'red',
        paddingRight: '12px',
        paddingLeft: '8px',
    }

    const dispatch = useDispatch();
    const { hoverId } = useSelector((state) => state.chatBot);
    const { handleSendMessage } = useAiBot()
    const queryClient = useQueryClient();

    const tableData = queryClient.getQueriesData({ queryKey: ["tableDataa"] });


    const handleAskAi = () => {
        let message;
        try {
            dispatch(toggleBot({ closeAi: false }))
            if (isTrafficSourceLevel) {
                const data = tableData?.[0]?.[1]?.campaign ?? null;
                if (!data) {
                    console.log('no data found on table')
                    return
                }

                if (!data || data?.length === 0) {
                    toastSetter("info", "Data Not Found. 🔍🚫",);
                    return
                }

                const removeFields = [
                    'campaign_status',
                    "campaign_name",
                    "ad_set_name",
                    "ad_set_status",
                    "Reported Sale",
                    "Reported ROAS",
                    "ad_status",
                    "Product Name",
                    "Creative"
                ]

                // filtering data to removing unnecesarry field
                const filteredDataRecursive = filterNestedFields(data, removeFields);

                const sortedWithSpendData = [...filteredDataRecursive].sort((a, b) => b.Spend - a.Spend);

                const stringifyData = JSON.stringify(sortedWithSpendData).substring(0, 100000)

                message = `Analyze our ad-level data for pinpointing the highest and lowest performers. Provide actionable recommendations to optimize underperformers, offer strategic insights for budget reallocation towards winning ads, and suggest which ads we should prioritize for future campaigns. `

                handleSendMessage(message, true, stringifyData)
            } else {
                const value = tableLevel === "ad" ? row?.ad_name : tableLevel === "adset" ? row.ad_set_name : row.category
                message = `Can you analyze the performance of the ${tableLevel} '${value}' over the last 7 days? Identify any anomalies, provide actionable recommendations, suggest budget strategies if relevant, and forecast potential performance trends based on recent data`
                handleSendMessage(message)
            }
        } catch (error) {
            console.error('error ', error)
        }
    };


    const { reportingFBLonlyAccess } = useSelector((state) => state.trafficSource);

    if (!reportingFBLonlyAccess) {
        return null
    }

    if (hoverId === 'trafficLevel' && isTrafficSourceLevel) {
        const data = tableData?.[0]?.[1]?.campaign ?? null;
        if (!data) {
            return null
        }
    }


    return (
        (row?.id === hoverId || (hoverId === 'trafficLevel' && isTrafficSourceLevel)) &&
        <div
            style={onTableColStyle}
        >
            <button
                style={{
                    background: "none",
                    cursor: "pointer",
                    height: '28px',
                    border: 'none',
                }}
                onClick={handleAskAi}
            >
                <img
                    style={{ width: '100%', height: '100%' }}
                    alt='ai-icon-btn' src={TableAiIcon} />
            </button>

        </div >
    )
}

export default React.memo(TableHoverBtn)
