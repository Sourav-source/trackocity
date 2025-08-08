import React from "react";
import ApexCharts from "react-apexcharts";

const RadialBarChart = () => {
  const chartOptions = {
    chart: {
      type: "radialBar",
      // height: 300, // Adjust the height as needed
    },
    colors: ["#ff7b00"], // Orange for progress, grey for the remainder
    series: [2.49], // 2.49% progress and 97.51% remaining
    labels: [""], // Custom label
    tooltip: {
      enabled: false, // Disable tooltip if not needed
    },
    plotOptions: {
      radialBar: {
        dataLabels: {
          show: false, // This disables the central label
        },
         // The "track" setting controls the background (remaining portion) color
         track: {
          background: "#787575", // Set the color of the remaining portion here
          opacity: 1,
          margin: 8, // You can adjust this to create a gap between the progress and the background
        },
      },
    },
  };

  return (
    <ApexCharts
      options={chartOptions}
      series={chartOptions.series}
      type="radialBar"
      height={400}
      width="100%"
    />
  );
};

export default RadialBarChart;
