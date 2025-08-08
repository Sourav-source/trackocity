import React from "react";
import ApexCharts from "react-apexcharts";

// Custom Legend component
const CustomLegend = () => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "end",
      gap: "1rem",
      marginBottom: "0.5rem",
      marginRight: "1.75rem",
      marginTop: "1.25rem",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <div
        style={{ width: "12px", height: "12px", backgroundColor: "#ff7b00" }}
      ></div>
      <span style={{ color: "white", fontSize: "0.875rem" }}>Sales</span>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <div
        style={{ width: "12px", height: "12px", backgroundColor: "#c7cb00" }}
      ></div>
      <span style={{ color: "white", fontSize: "0.875rem" }}>Revenue</span>
    </div>
  </div>
);

const HorizontalBarChart = ({
  data,
  categories,
  percentageValue,
  isZeroDayIncluded,
}) => {
  let newCategories = isZeroDayIncluded
    ? [
        "0",
        "1",
        "2-7",
        "8-14",
        "15-30",
        "31-60",
        "61-90",
        "91-180",
        "181-360",
        "360+",
      ]
    : [
        "1",
        "2-7",
        "8-14",
        "15-30",
        "31-60",
        "61-90",
        "91-180",
        "181-360",
        "360+",
      ];

  const series = [
    {
      name: "Sales",
      data: data,
    },
    {
      name: "Revenue",
      data: percentageValue,
    },
  ];

  const options = {
    chart: {
      type: "bar",
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        columnWidth: "50%",
      },
    },
    legend: {
      show: false, // Disable built-in legend
    },
    yaxis: [
      {
        title: {
          style: { fontSize: "14px", fontWeight: "bold" },
        },
        labels: {
          formatter: (value) => `${value}%`,
          style: { colors: "#818283", fontWeight: "normal" },
        },
        min: 0,
        max: 100,
      },
      {
        opposite: true,
        title: {
          style: { fontSize: "14px", fontWeight: "bold" },
        },
        labels: {
          formatter: (value) => `${value}%`,
          style: { colors: "#818283", fontWeight: "normal" },
        },
        min: 0,
        max: 100,
      },
    ],
    xaxis: {
      categories: newCategories,
      title: {
        style: { fontSize: "14px", fontWeight: "bold" },
      },
      labels: {
        style: { colors: "#fff", fontWeight: "500" },
      },
    },
    fill: {
      colors: ["#ff7b00", "#c7cb00"],
    },
    dataLabels: {
      enabled: false,
    },
    grid: {
      show: true,
      borderColor: "#454547",
      strokeDashArray: 0,
      strokeWidth: 0.5,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: (value) => `${value}%`,
      },
    },
  };

  return (
    <div
      style={{
        width: "100%",
      }}
    >
      <CustomLegend />
      <ApexCharts
        options={options}
        series={series}
        type="bar"
        height={250}
        width="100%"
      />
    </div>
  );
};

export default HorizontalBarChart;
