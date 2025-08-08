import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { AreaChartLoader } from "../loadingComponent/SkeletonLoader";
import {
  formatBigNumber,
  simplifyNumber,
  transformToInternationalNumber,
} from "../../utils";
import { useDispatch, useSelector } from "react-redux";
import { setJourneys } from "../../redux/reducers/journeySlice";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";

function AreaChart({
  graphDataa,
  isFetching,
  setFilterText,
  setSelectedAdList,
}) {
  // const { data, isError, errorMessage, isFetching } = graphData;
  const dispatch = useDispatch();
  const newdates = [];
  const newMonths = [];
  // Create an empty set
  let monthSet = new Set();

  const convertDates = (date) => {
    const currentDate = new Date(date);
    const day = currentDate.getDate();
    const month = currentDate.getMonth();
    newMonths.push(month);
    const monthName = currentDate.toLocaleString("en-US", { month: "short" });
    monthSet.add(monthName);

    return `${day}`;
  };

  const handleClick = () => {
    // This should be an object, not a boolean
    dispatch(setJourneys("open"));
    dispatch(setFilterText(""));
    dispatch(setSelectedAdList("campaign"));
  };

  // Extracting dates and sales/revenue data from the new structure
  const dates = graphDataa?.data ? Object.keys(graphDataa.data) : [];

  if (dates) {
    dates.map((date) => {
      const newDateValue = convertDates(date);
      newdates.push(newDateValue);
    });
  }

  const salesData = dates.map((date) => {
    return graphDataa.data[date][0]?.sales ?? 0;
  });

  const revenueData = dates.map((date) => {
    return graphDataa.data[date][0]?.revenue ?? 0;
  });

  const { hasAccess } = useFeatureAccess();

  return (
    <React.Fragment>
      {isFetching ? (
        <AreaChartLoader />
      ) : (
        <>
          <div className="area-head">
            <h2
              style={{
                color: "#fff",
                fontSize: "16px",
                fontWeight: "700",
                marginBottom: "10px",
              }}
            >
              REVENUE vs SALES
            </h2>
            <div className="report-head">
              <div className="sales">
                <p className="yellow"></p>
                <p>Sales</p>
              </div>
              <div className="revenue">
                <p className="orange"></p>
                <p>Revenue</p>
              </div>
              {hasAccess("SALES_REPORT") &&
                <div className="image-container-report">
                  <img
                    className="sales-interaction light-orange"
                    onClick={handleClick}
                    alt="ing"
                    style={{ height: "25px", cursor: "pointer", width: "30px" }}
                    src="sales&revenue.png"
                  ></img>
                  <img
                    className="sales-interaction dark-orange"
                    onClick={handleClick}
                    alt="dark orange"
                    style={{ height: "30px", width: "35px", cursor: "pointer" }}
                    src="drak orange.png"
                  />
                </div>
              }
            </div>
          </div>

          <div className="body-head">
            <span className="data-item remove-border">
              <h2>
                {graphDataa?.revenue &&
                  transformToInternationalNumber(graphDataa?.revenue)}
              </h2>
              <p>Total Revenue</p>
            </span>

            <span
              style={{
                padding: "0 30px 0 0",
              }}
            >
              <h2 style={{ color: "#c7cb00" }}>
                {graphDataa?.sales !== null &&
                  transformToInternationalNumber(graphDataa?.sales)}
              </h2>
              <p>Total Sales</p>
            </span>
          </div>
          <Chart
            className="exclude-zoom"
            type="line"
            width={"100%"}
            // height={220}
            height={190}
            series={[
              {
                name: "Sales",
                type: "line",
                data: salesData,
              },
              {
                name: "Revenue",
                type: "bar",
                data: revenueData,
              },
            ]}
            options={{
              chart: {
                type: "area",
                toolbar: {
                  show: false,
                },
              },
              colors: ["#c7cb00", "#ff7b00"], // Colors for sales and revenue
              legend: {
                show: false,
                position: "bottom",
              },
              stroke: {
                width: 3, // Set the width of the line for sales
                curve: "smooth",
              },
              xaxis: {
                categories: newdates,
                labels: {
                  style: {
                    fontSize: 10,
                    fontWeight: "500",
                    colors: "#9c9c9d",
                    display: "flex",
                    flexDirection: "column",
                  },
                },
                tickAmount: 22, // Set the tick amount for the x-axis
                rotate: 0,
              },
              yaxis: [
                {
                  labels: {
                    style: {
                      fontSize: 10,
                      fontWeight: "500",
                      colors: "#9c9c9d",
                    },
                    // offsetX: isFirefox ? 30 : 0,
                  },
                  title: {
                    text: "Sales",
                    style: { fontSize: 12, color: "#c7cb00" },
                    // offsetX: isFirefox ? 30 : 5,
                  },
                  opposite: true, // Placing the Y-axis on the right side
                  tickAmount: 7,
                },
                {
                  labels: {
                    formatter: function (value) {
                      // // Example: Change the format to international numbers or add currency
                      // console.log(simplifyNumber(value))
                      // return simplifyNumber(value);
                      // return value
                      return 999 > value ? value : simplifyNumber(value);
                    },
                    style: {
                      fontSize: 10,
                      fontWeight: "500",
                      colors: "#9c9c9d",
                    },
                  },
                  title: {
                    text: "Revenue",
                    style: { fontSize: 14, color: "#ff7b00" },
                    // offsetX: isFirefox ? -30 : 0,
                  },
                },
              ],
              tooltip: {
                custom: function ({ series, seriesIndex, dataPointIndex, w }) {
                  const date = Object.keys(graphDataa.data)[dataPointIndex];
                  const salesValue = series[0][dataPointIndex];
                  const revenueValue = series[1][dataPointIndex];

                  return (
                    '<div class="arrow_box">' +
                    '<span class="date"><spanr>Date: </spanr>' +
                    '<span class="content">' +
                    date +
                    "</span>" +
                    "</span>" +
                    '<span class="itemtool"><span class="titletool">Revenue: </span>' +
                    '<span class="content">' +
                    formatBigNumber(revenueValue) +
                    "</span>" +
                    "</span>" +
                    '<span class="itemtool"><span class="titletool">Sales: </span>' +
                    '<span class="content">' +
                    salesValue +
                    "</span>" +
                    "</span>" +
                    "</div>"
                  );
                },
              },
            }}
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
      )}
    </React.Fragment>
  );
}

export default AreaChart;
