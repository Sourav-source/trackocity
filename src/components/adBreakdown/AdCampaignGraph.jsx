
import Chart from 'react-apexcharts';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { AreaChartLoader } from '../loadingComponent/SkeletonLoader';
import { formatBigNumber } from '../../utils';


const AdCampaignGraph = ({ isLoading, data, metric1, metric2 }) => {

    const { click_id, data_level } = useSelector((state) => state.adBreakdown)
    const [selectedMetric1, setSelectedMetric1] = useState(metric1 || 'Clicks');
    const [selectedMetric2, setSelectedMetric2] = useState(metric2 || 'Impression');
    let monthSet = new Set();


    // Use provided data or fall back to sample data
    const actualData = (data && data.length > 0) ? data : null

    // Get available metrics from the data
    const removeFieldsFromMetrics = ["campaign_name", "campaignid", "adsetid", "adset_name", "ad_name", "adid", "level_type", "dated",]
    const metricOptions = actualData?.[0] && Object.keys(actualData?.[0])?.filter((key) => !removeFieldsFromMetrics.includes(key))

    const chartData = data_level === "campaign" ? actualData?.filter(i => i["level_type"] === data_level) :
        data_level === "adset" ? actualData?.filter(i => i["level_type"] === data_level && click_id === i.adsetid) :
            data_level === "ad" ? actualData?.filter(i => i["level_type"] === data_level && click_id === i.adid) : []


    const formatDate = (dateString, forTooltip = false) => {
        const date = new Date(dateString);

        if (forTooltip) {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
        monthSet.add(date.toLocaleDateString('en-US', { month: 'short' }));
        // return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return date.toLocaleDateString('en-US', { day: 'numeric' });
    };



    const getChartOptions = (selectedMetric, selectedMetric2) => {
        if (!chartData || chartData.length === 0) {
            return {
                chart: { type: 'line', height: 300 },
                series: [
                    { name: selectedMetric, data: [], type: 'line', color: '#ff8c00' },
                    { name: selectedMetric2, data: [], type: 'line', color: '#ffff00' }
                ],
                xaxis: { categories: [] }
            };
        }

        // Sort chartData by date first (earliest to latest)
        const sortedChartData = [...chartData].sort((a, b) => {
            const dateA = new Date(a.dated);
            const dateB = new Date(b.dated);
            return dateA - dateB; // Ascending order (left to right: oldest to newest)
        });

        // Convert string values to numbers where needed using sorted data
        const firstSeries = sortedChartData.map(d => {
            const value = d[selectedMetric];
            return typeof value === 'string' ? parseFloat(value) || 0 : (value || 0);
        });

        const secondSeries = sortedChartData.map(d => {
            const value = d[selectedMetric2];
            return typeof value === 'string' ? parseFloat(value) || 0 : (value || 0);
        });

        return {
            chart: {
                type: 'line',
                height: 300,
                background: 'transparent',
                toolbar: { show: false }
            },
            series: [
                { name: selectedMetric, data: firstSeries, type: 'line', color: '#ff8c00', yAxisIndex: 1 },
                { name: selectedMetric2, data: secondSeries, type: 'line', color: '#ffff00', yAxisIndex: 0 }
            ],
            stroke: {
                width: 3,
                curve: 'smooth'
            },
            xaxis: {
                categories: sortedChartData?.map(d => formatDate(d.dated)), // Use sorted data
                labels: { style: { colors: '#ffffff' } },
                axisBorder: { color: '#444' },
                axisTicks: { color: '#444' },
                tickAmount: 22,
            },
            yaxis: [
                {
                    labels: {
                        formatter: function (value) {
                            return value
                            // return 999 > value ? value : simplifyNumber(value)
                        },
                        style: {
                            fontSize: 10,
                            fontWeight: "500",
                            colors: "#9c9c9d",
                        },
                    },
                    title: {
                        text: selectedMetric?.charAt(0).toUpperCase() + selectedMetric?.slice(1), // Fixed: was selectedMetric1
                        style: { fontSize: 12, color: "#ff7b00" },
                    },
                    opposite: false, // Left side Y-axis
                    tickAmount: 7,
                },
                {
                    labels: {
                        formatter: function (value) {
                            return value
                            // return 999 > value ? value : simplifyNumber(value)
                        },
                        style: {
                            fontSize: 10,
                            fontWeight: "500",
                            colors: "#9c9c9d",
                        },
                    },
                    title: {
                        // text: selectedMetric2,
                        text: selectedMetric2?.charAt(0).toUpperCase() + selectedMetric2?.slice(1),
                        style: { fontSize: 14, color: "#c7cb00" },
                    },
                    opposite: true, // Right side Y-axis
                },
            ],
            grid: {
                show: true,
                strokeDashArray: 0,
                // borderColor: "gray",
                borderColor: "#443f3f9e",
            },
            legend: { show: false },
            // tooltip: { theme: 'dark' }
            tooltip: {
                custom: function ({ series, seriesIndex, dataPointIndex, w }) {
                    const date = sortedChartData[dataPointIndex]?.dated;
                    const value_1 = series[0][dataPointIndex];
                    const value_2 = series[1][dataPointIndex];

                    return (
                        '<div class="arrow_box" style={{background: "#f5e48d"}}>' +
                        '<span class="date"><spanr>Date: </spanr>' +
                        '<span class="content">' +
                        formatDate(date, true) +
                        "</span>" +
                        "</span>" +
                        `<span class="itemtool"><span class="titletool">${selectedMetric1}: </span>` +
                        '<span class="content">' +
                        formatBigNumber(value_1) +
                        "</span>" +
                        "</span>" +
                        `<span class="itemtool"><span class="titletool">${selectedMetric2}:</span>` +
                        '<span class="content">' +
                        formatBigNumber(value_2) +
                        "</span>" +
                        "</span>" +
                        "</div>"
                    );
                },
            }
        };
    };



    return (
        <div style={styles.chartsContainer}>
            <div style={styles.chartCard}>
                <div style={styles.chartHeader}>
                    <h3>Graph Representation</h3>
                    {metricOptions && <div style={{ marginTop: '20px', display: 'flex', alignItems: "center", justifyContent: 'space-between', gap: '15px' }}>
                        <div style={styles.metricSelector}>
                            <select
                                value={selectedMetric1}
                                onChange={(e) => setSelectedMetric1(e.target.value)}
                                style={styles.metricSelect}
                                className='adbreakdown-metric-select'
                            >
                                {metricOptions?.map(option => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div style={styles.metricSelector}>
                            <div style={styles.metricSelector}>
                                <select
                                    value={selectedMetric2}
                                    onChange={(e) => setSelectedMetric2(e.target.value)}
                                    style={{ ...styles.metricSelect, background: '#c7cb00' }}
                                    className='adbreakdown-metric-select'
                                >
                                    {metricOptions?.map(option => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                    }
                </div>
                <div className='adbreakdown-graph-container' style={styles.chartContent}>
                    {isLoading ? <AreaChartLoader /> : <><Chart
                        className="exclude-zoom"
                        options={getChartOptions(selectedMetric1, selectedMetric2)}
                        series={getChartOptions(selectedMetric1, selectedMetric2).series}
                        type="line"
                        height={200}

                    />
                        <div className="reporting-months">
                            {Array.from(monthSet).map((mon) => (
                                <div
                                    key={mon}
                                // style={{ margin: "0 auto" }}
                                >
                                    <span className="mone">{mon}</span>
                                </div>
                            ))}
                        </div>
                    </>
                    }

                </div>
            </div>
        </div>
    );
};


export default AdCampaignGraph









const styles = {

    chartsContainer: {
        flex: 1,
        padding: '25px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        // paddingBottom: '0'
    },
    chartCard: {
        backgroundColor: '#1B1C1E',
        borderRadius: '20px',
        padding: '35px',
        paddingBottom: '0',
        maxWidth: '100%'
    },
    chartHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        flexDirection: 'column',
    },
    metricSelector: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    },
    metricIcon: {
        color: '#ff8c00',
        fontSize: '16px',
        flex: '1'
    },
    metricSelect: {
        backgroundColor: '#ff8c00',
        color: '#000',
        border: 'none',
        padding: '6px 12px',
        borderRadius: '4px',
        fontSize: '12px',
        fontWeight: 'bold',
        outline: 'none',
        cursor: 'pointer'
    },
    chartContent: {
        marginBottom: '10px'
    },

};


