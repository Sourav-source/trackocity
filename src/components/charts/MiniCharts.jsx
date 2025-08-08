import Chart from "react-apexcharts";
import {
  capitalizeFirstLetter,
  formatNumber,
} from "../../utils";

const MiniCharts = ({ mainTitle, data, title, index, roundupValues }) => {
  
  // Extract date categories from data array for x-axis
  const categories = Array.isArray(data) ? data.map((item) => item?.date) : [];

  // Extract values from data array for chart series
  const seriesData = Array.isArray(data) ? data.map((item) => item?.value) : [];

  // ApexCharts configuration object
  const chartOptions = {
    chart: {
      type: "area",
      toolbar: {
        show: false, // Hide chart toolbar for cleaner appearance
      },
    },
    xaxis: {
      categories: categories,
      tickAmount: 6,
      axisBorder: {
        show: false,
      },
      labels: {
        rotate: 0,
        show: true,
        // Format x-axis labels to show only day numbers
        formatter: function (value) {
          const date = new Date(value);
          const day = String(date.getDate());
          return day;
        },
        style: {
          fontSize: "0.65rem",
          fontWeight: "500",
          colors: "white",
        },
      },
    },
    yaxis: [
      {
        labels: {
          show: false, // Hide y-axis labels for minimal design
          formatter: function (value) {
            return formatNumber(value);
          },
          style: {
            fontSize: "0.7rem",
            fontWeight: "500",
            colors: "#9c9c9d",
          },
        },
      },
    ],
    colors: ["#c7cb00"], // Chart color scheme
    dataLabels: {
      enabled: false, // Disable data labels on chart points
    },
    stroke: {
      width: 4,
      curve: "smooth", // Smooth curve for better visual appeal
    },
    legend: {
      show: false, // Hide legend for minimal design
    },
    // Custom tooltip configuration
    tooltip: {
      custom: function ({ series, seriesIndex, dataPointIndex, w }) {
        const date = new Date(categories[dataPointIndex]);
        const formattedDate = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;

        // Check if series data exists for the current point
        if (
          series &&
          series[seriesIndex] &&
          series[seriesIndex][dataPointIndex] !== undefined
        ) {
          const value = series[seriesIndex][dataPointIndex];
          let tooltipContent = '<div class="arrow_box">';

          // Add formatted date to tooltip
          tooltipContent += `<span class="date"><span>Date:</span> <span>${formattedDate}</span></span>`;

          // Add value with appropriate title formatting
          tooltipContent += `<span class="itemtool"><span class="titletool">${
            title === "CPA" || title === "AOV" || title === "ROI"
              ? title
              : capitalizeFirstLetter(title)
          }: </span> <span class="content">${roundupValues(value, title)}</span></span>`;

          tooltipContent += "</div>";
          return tooltipContent;
        } else {
          // Fallback for undefined data
          return '<div class="arrow_box">Data not available</div>';
        }
      },
    },
    // Grid configuration for chart background
    grid: {
      show: true,
      strokeDashArray: 2,
      xaxis: {
        lines: {
          show: true, // Show vertical grid lines
        },
      },
      yaxis: {
        lines: {
          show: false, // Hide horizontal grid lines
        },
      },
    },
  };

  // Chart series configuration with single data series
  const series = [{ name: "capitalizeFirstLetter(title)", data: seriesData }];

  return (
    <>
      <Chart
        options={chartOptions}
        series={series}
        type="area"
        width={"100%"}
        height={"70%"}
        className="mini-chart exclude-zoom"
      />
    </>
  );
};

export default MiniCharts;