
// import React, { useState } from "react";
// import Select from "react-select";


// import ReactApexChart from "react-apexcharts";
// import { ErrorBoundary } from "react-error-boundary";
// import { AiOutlineAreaChart, AiOutlineLineChart, AiOutlineBarChart, AiOutlinePieChart, AiFillPieChart } from 'react-icons/ai';


// function ChartComponent({ chartSpec }) {
//     const [chartType, setChartType] = useState(chartSpec?.chartType?.toLowerCase() || "line");
//     console.log('chartSpec ', chartSpec)

//     // Transform data for pie/donut charts
//     const transformToPieData = (series, categories) => {
//         return {
//             series: series?.map((s) => s.data)?.flat() || [], // Ensure series is a flat array
//             labels: categories || [], // Use categories as labels
//         };
//     };

//     const adaptChartSpec = () => {
//         const { series, options } = chartSpec;


//         if (chartType === "pie" || chartType === "donut") {
//             // Transform data for pie/donut charts
//             const transformed = transformToPieData(series, options?.xaxis?.categories);
//             return {
//                 series: transformed.series,
//                 options: {
//                     ...options,
//                     chart: {
//                         ...options.chart,
//                         type: chartType,
//                     },
//                     labels: transformed.labels, // Add labels for pie/donut
//                     plotOptions: {
//                         pie: {
//                             dataLabels: {
//                                 formatter: function (val) {
//                                     // Format the value (e.g., round to 2 decimal places)
//                                     return parseFloat(val).toFixed(2);

//                                 },
//                                 enabled: false,
//                             },
//                         },

//                         donut: {
//                             dataLabels: {
//                                 formatter: function (val) {
//                                     // Format the value (e.g., round to 2 decimal places)
//                                     return parseFloat(val).toFixed(2);
//                                 },
//                             },
//                         },
//                     },
//                 },
//             };
//         }

//         // if (chartType === 'pie' || chartType === 'donut') {
//         //     const transformed = transformToPieData(series, options?.xaxis?.categories);
//         //     return {
//         //         series: transformed.series,
//         //         options: {
//         //             ...options,
//         //             chart: {
//         //                 type: chartType,
//         //                 toolbar: {
//         //                     show: true,
//         //                     tools: {
//         //                         download: true,
//         //                         selection: false,
//         //                         zoom: false,
//         //                         zoomin: false,
//         //                         zoomout: false,
//         //                         pan: false,
//         //                         reset: false,
//         //                     },
//         //                 },
//         //                 animations: {
//         //                     enabled: true,
//         //                     easing: 'easeinout',
//         //                     speed: 800,
//         //                 },
//         //             },
//         //             labels: transformed.labels,
//         //             legend: {
//         //                 position: 'bottom',
//         //                 horizontalAlign: 'center',
//         //                 fontSize: '14px',
//         //                 markers: {
//         //                     width: 12,
//         //                     height: 12,
//         //                     radius: 12,
//         //                 },
//         //             },
//         //             plotOptions: {
//         //                 pie: {
//         //                     donut: {
//         //                         size: '65%',
//         //                         labels: {
//         //                             show: true,
//         //                             total: {
//         //                                 show: true,
//         //                                 showAlways: true,
//         //                                 formatter: function (w) {
//         //                                     return w.globals.seriesTotals.reduce((a, b) => a + b, 0);
//         //                                 },
//         //                             },
//         //                         },
//         //                     },
//         //                 },
//         //             },
//         //             dataLabels: {
//         //                 enabled: false,
//         //             },
//         //             tooltip: {
//         //                 enabled: true,
//         //                 theme: 'light',
//         //                 y: {
//         //                     formatter: (val) => val.toLocaleString(),
//         //                 },
//         //             },
//         //             colors: [
//         //                 '#008FFB',
//         //                 '#00E396',
//         //                 '#FEB019',
//         //                 '#FF4560',
//         //                 '#775DD0',
//         //                 '#546E7A',
//         //                 '#26a69a',
//         //             ],
//         //         },
//         //     };
//         // }

//         // Ensure valid series and categories
//         const adaptedSeries = series?.map((s) => ({ ...s })) || [{ name: "Dataset", data: [] }];
//         const categories = options?.xaxis?.categories || ["N/A"];

//         return {
//             series: adaptedSeries,
//             options: {
//                 ...options,
//                 chart: {
//                     ...options.chart,
//                     type: chartType,
//                     toolbar: { show: true },
//                 },
//                 colors: ["#c7cb00", "#ff7b00"], // Customize colors for better visuals
//                 xaxis: {
//                     ...options.xaxis,
//                     categories, // Ensure categories are set
//                     title: {
//                         text: options?.xaxis?.title?.text || "Categories",
//                         style: { fontSize: "14px", fontWeight: 600 },
//                     },
//                 },
//                 yaxis: {
//                     ...options.yaxis,
//                     title: {
//                         text: options?.yaxis?.title?.text || "Values",
//                         style: { fontSize: "14px", fontWeight: 600 },
//                     },

//                     labels: {
//                         formatter: function (value) {
//                             return value; // Return the raw value without formatting
//                         },
//                     },
//                 },
//                 plotOptions: {
//                     bar: {
//                         horizontal: false, // Vertical bars
//                         columnWidth: "50%", // Adjust bar width
//                         dataLabels: { position: "top" },

//                     },
//                 },
//                 grid: {
//                     borderColor: "#E0E0E0",
//                     strokeDashArray: 5, // Add dashed grid lines
//                 },
//                 legend: {
//                     position: "top",
//                     horizontalAlign: "center",
//                     fontSize: "14px",
//                 },
//                 tooltip: {
//                     enabled: true,
//                     theme: "light",
//                     y: {
//                         formatter: (val) => val.toFixed(2), // Format tooltip values
//                     },
//                 },
//             },
//         };
//     };

//     const { series, options } = adaptChartSpec();

//     return (
//         <div>
//             <div className="chart-buttons">

//                 <ChartButtons chartType={chartType} setChartType={setChartType} />
//             </div>
//             <ErrorBoundary
//                 resetKeys={[chartType]}
//                 fallback={<ChartErrorBoundary />}
//             >
//                 <ReactApexChart
//                     options={options}
//                     series={series}
//                     type={chartType} // Dynamically update chart type
//                     height={300}
//                 // width="600px"
//                 />
//             </ErrorBoundary>

//         </div >
//     );
// }

// export default ChartComponent;


const ChartErrorBoundary = () => {
    return <div
        style={{
            color: "#fff",
            padding: "1rem 3rem",
            height: '200px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',

        }}
    >
        Unable To Render This Chart 😕
    </div>
}




const ChartButtons = ({ setChartType, chartType }) => {
    const chartButtons = [
        { value: 'area', Icon: AiOutlineAreaChart, type: 'area', icon: AiOutlineAreaChart, label: 'Area' },
        { value: 'line', Icon: AiOutlineLineChart, type: 'line', icon: AiOutlineLineChart, label: 'Line' },
        { value: 'bar', Icon: AiOutlineBarChart, type: 'bar', icon: AiOutlineBarChart, label: 'Bar' },
        { value: 'pie', Icon: AiOutlinePieChart, type: 'pie', icon: AiOutlinePieChart, label: 'Pie' },
        { value: 'donut', Icon: AiFillPieChart, type: 'donut', icon: AiFillPieChart, label: 'Donut' },
    ];

    const formatOptionLabel = ({ label, icon: Icon }) => (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {Icon && <Icon size={18} />}
            <span>{label}</span>
        </div>
    );

    return <div className="chart_btn_styles">
        {/* {chartButtons.map(({ type, icon: Icon, label }) => (
            <button
                key={type}
                onClick={() => setChartType(type)}
                className={`chart-button ${chartType === type ? 'active' : ''}`}
            >
                <Icon size={18} />
                <span>{label}</span>
            </button>
        ))} */}

        <div>
            <Select
                options={chartButtons}
                // value={chartType}
                value={chartButtons.find((option) => option.value === chartType)}
                onChange={(selectedOption) => setChartType(selectedOption.value)}
                formatOptionLabel={formatOptionLabel}
                isSearchable={false}
                styles={{
                    control: (baseStyles) => ({
                        ...baseStyles,
                        borderRadius: 5,
                        borderColor: "#ccc",
                        boxShadow: "none",
                        background: '#ff7b00',
                        width: "100%",
                        minWidth: '100px',

                    }),
                    singleValue: (baseStyles) => ({
                        ...baseStyles,
                        color: "white",
                        padding: 'none'
                    }),
                    menu: (baseStyles) => ({
                        ...baseStyles,
                        width: "100%",
                        cursor: 'pointer'
                    }),
                    indicatorSeparator: () => ({
                        display: "none",
                    }),
                    option: (baseStyles, { isFocused, isSelected }) => ({
                        ...baseStyles,
                        backgroundColor: isSelected ? "#ff7b00" : isFocused ? "#f0f0f0" : "transparent",
                        color: isSelected ? "white" : "#333",
                        padding: "8px 12px",
                        cursor: "pointer",
                        "&:hover": {
                            backgroundColor: "#ff7b00",
                            color: "white",
                        },
                    }),

                }}
            />
        </div>
    </div>

}



// =================================
// =================================
// =================================
// =================================


import React, { useState } from "react";
import Select from "react-select";
import ReactApexChart from "react-apexcharts";
import { ErrorBoundary } from "react-error-boundary";
import { AiOutlineAreaChart, AiOutlineLineChart, AiOutlineBarChart, AiOutlinePieChart, AiFillPieChart } from 'react-icons/ai';

function ChartComponent({ chartSpec }) {
    const [chartType, setChartType] = useState(chartSpec?.chartType?.toLowerCase() || "line");

    // Deep clone the chartSpec object to ensure mutability
    const clonedChartSpec = JSON.parse(JSON.stringify(chartSpec));

    // Transform data for pie/donut charts
    const transformToPieData = (series, categories) => {
        return {
            series: series?.map((s) => s.data)?.flat() || [], // Ensure series is a flat array
            labels: categories || [], // Use categories as labels
        };
    };

    const adaptChartSpec = () => {
        const { series, options } = clonedChartSpec;

        if (chartType === "pie" || chartType === "donut") {
            // Transform data for pie/donut charts
            const transformed = transformToPieData(series, options?.xaxis?.categories);
            return {
                series: transformed.series,
                options: {
                    ...options,
                    chart: {
                        ...options.chart,
                        type: chartType,
                    },
                    labels: transformed.labels, // Add labels for pie/donut
                    plotOptions: {
                        pie: {
                            dataLabels: {
                                formatter: function (val) {
                                    // Format the value (e.g., round to 2 decimal places)
                                    return parseFloat(val).toFixed(2);
                                },
                                enabled: false,
                            },
                        },
                        donut: {
                            dataLabels: {
                                formatter: function (val) {
                                    // Format the value (e.g., round to 2 decimal places)
                                    return parseFloat(val).toFixed(2);
                                },
                            },
                        },
                    },
                },
            };
        }

        // Ensure valid series and categories
        const adaptedSeries = series?.map((s) => ({ ...s })) || [{ name: "Dataset", data: [] }];
        const categories = options?.xaxis?.categories || ["N/A"];
        return {
            series: adaptedSeries,
            options: {
                ...options,
                chart: {
                    ...options.chart,
                    type: chartType,
                    toolbar: { show: true },
                },
                colors: ["#c7cb00", "#ff7b00"], // Customize colors for better visuals
                xaxis: {
                    ...options.xaxis,
                    categories, // Ensure categories are set
                    title: {
                        text: options?.xaxis?.title?.text || "Categories",
                        style: { fontSize: "10px", fontWeight: 600 },
                    },
                },
                yaxis: {
                    ...options.yaxis,
                    title: {
                        text: options?.yaxis?.title?.text || "Values",
                        style: { fontSize: "10px", fontWeight: 600 },
                    },
                    labels: {
                        formatter: function (value) {
                            return value; // Return the raw value without formatting
                        },
                    },
                },
                plotOptions: {
                    bar: {
                        horizontal: false, // Vertical bars
                        columnWidth: "50%", // Adjust bar width
                        dataLabels: { position: "top" },
                    },
                },
                grid: {
                    borderColor: "#E0E0E0",
                    strokeDashArray: 5, // Add dashed grid lines
                },
                legend: {
                    position: "top",
                    horizontalAlign: "center",
                    fontSize: "10px",
                },
                tooltip: {
                    enabled: true,
                    theme: "light",
                    y: {
                        formatter: (val) => val.toFixed(2), // Format tooltip values
                    },
                },
            },
        };
    };

    const { series, options } = adaptChartSpec();

    return (
        <div>
            <div className="chart-buttons">
                <ChartButtons chartType={chartType} setChartType={setChartType} />
            </div>
            <ErrorBoundary
                resetKeys={[chartType]}
                fallback={<ChartErrorBoundary />}
            >
                <ReactApexChart
                    options={options}
                    series={series}
                    type={chartType} // Dynamically update chart type
                    height={280}
                    className={'exclude-zoom'}
                />
            </ErrorBoundary>
        </div>
    );
}

export default ChartComponent;