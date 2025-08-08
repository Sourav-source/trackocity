import React, { Suspense, useEffect, useState } from "react";
import "./styles.css";
import { DatePicker } from "../../components";
import { useDispatch, useSelector } from "react-redux";
import { setDashDate } from "../../redux/reducers/dateSlice";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDashboardGraphData,
  getDashboardTrafficData,
  getDashboardMetricData,
} from "../../services/api/dashboardApis";
import { FinalDashboardSectionLoader } from "../../components/loadingComponent/SkeletonLoader";
import { ErrorPage1, ErrorPage2 } from "../../components/errorPages/ErrorPage";
import Header from "../../components/CommonPageHeader/Header";
import useRefreshCount from "../../hooks/useRefreshCount";

// Lazy load the DashboardSection component for better performance
const DashboardSection = React.lazy(() => import("./DashboardSection"));

/**
 * Transform raw dashboard graph data into a standardized format
 * @param {Object} originalData - Raw data from API containing metrics like ROI, revenue, etc.
 * @returns {Array} Formatted array of metric objects with consistent structure
 */
function transformData(originalData = {}) {
  // Return empty array if no valid data is provided
  if (!originalData || typeof originalData !== "object") return [];

  const formattedData = [];

  // Map API keys to display-friendly labels
  const transformations = {
    roi: "ROI",
    revenue: "Total Revenue",
    aov: "AOV",
    cpa: "CPA",
    spend: "Spend",
    sales: "Sales",
    profit: "Profit",
    cr: "Cr",
  };

  // Define the order in which metrics should appear in the dashboard
  const orderedKeys = [
    "roi",
    "revenue",
    "sales",
    "aov",
    "spend",
    "cpa",
    "profit",
    "cr",
  ];

  // Process each metric in the defined order
  for (const key of orderedKeys) {
    if (originalData[key]?.data) {
      const newData = {
        title: key.toUpperCase(),
        subtitle: transformations[key],
        data: originalData[key].data.map((item) => ({
          value: item.value,
          date: item.date,
        })),
        total: originalData[key].total || 0,
        compare: originalData[key].compare || 0,
      };
      formattedData.push(newData);
    }
  }

  return formattedData;
}

/**
 * Format metric data response from API to match component expectations
 * @param {Object} inputData - Raw metric data from API
 * @returns {Array} Formatted metric data for different platforms (meta, google, adspend)
 */
function formatMetricDataResponse(inputData) {
  // Define the order of metrics to be displayed
  const order = [
    "spend",
    "revenue",
    "sales",
    "roi",
    "profit",
    "aov",
    "clicks",
    "cpc",
    "cpa",
    "cpm",
  ];

  const output = [];

  // Process each platform's data (meta, google, adspend)
  for (const key in inputData) {
    if (inputData.hasOwnProperty(key)) {
      const data = inputData[key];

      // Extract all metric values
      const formattedData = {
        spend: data.spend,
        revenue: data.revenue,
        sales: data.sales,
        roi: data.roi,
        profit: data.profit,
        aov: data.aov,
        clicks: data.clicks,
        cpc: data.cpc,
        cpa: data.cpa,
        cpm: data.cpm,
      };

      // Reorder data according to the specified order
      const orderedData = {};
      order.forEach((k) => {
        orderedData[k] = formattedData[k];
      });

      output.push({
        title: key,
        data: [orderedData],
      });
    }
  }

  // Transform output to match component's expected format
  let newOutput = output.map((item, i) => {
    let values = {
      title: item.title,
      data: convertNewDataToOldFormat(item.data[0]),
    };

    // Add account presence flag for meta and google platforms
    if (item.title === "meta" || item.title === "google") {
      values.accountPresent = inputData[item.title].accountpresent;
    }

    return values;
  });

  return newOutput;
}

/**
 * Convert new data format to legacy format expected by dashboard components
 * @param {Object} newData - Data in new format
 * @returns {Array} Data converted to legacy format with proper ordering
 */
function convertNewDataToOldFormat(newData) {
  // Define the desired order of metric titles
  const order = [
    "ROI",
    "REVENUE",
    "SALES",
    "AOV",
    "SPEND",
    "PROFIT",
    "CPA",
    "CR",
  ];

  // Convert each metric to the expected format
  const oldDataFormat = Object.entries(newData)
    .map(([key, value]) => {
      if (newData[key]) {
        return {
          title: key.toUpperCase(),
          subtitle: key.charAt(0).toUpperCase() + key.slice(1),
          data: value.data,
          total: value.total,
          compare: value.compare,
        };
      }
    })
    .filter((item) => item !== undefined);

  // Sort the array based on the desired order
  oldDataFormat.sort((a, b) => order.indexOf(a.title) - order.indexOf(b.title));
  return oldDataFormat;
}

/**
 * Transform traffic data from API to component-friendly format
 * @param {Object} data - Raw traffic data from API
 * @returns {Array} Formatted traffic data with proper titles
 */
const transformTrafficData = (data) => {
  if (!data) return [];

  return [
    {
      ...data.pageview,
      title: "Page View",
      data: data?.pageview?.data,
    },
    {
      ...data.session,
      title: "Unique Session",
      data: data?.session?.data,
    },
    {
      ...data.localsession,
      title: "Session",
      data: data?.localsession?.data,
    },
    {
      ...data.nuser,
      title: "New Website Visitor",
      data: data?.nuser?.data,
    },
  ];
};

const Dashboard = () => {
  // State for date picker functionality
  const [selectedDates, setSelectedDates] = useState([]);
  const [compareToDates, setCompareToDates] = useState([]);
  const [isPopupOpen, setPopupOpen] = useState(false);

  // Get dashboard date range from Redux store
  const { dashdate } = useSelector((state) => state.date);

  const { refreshCount } = useRefreshCount();

  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // Fetch dashboard graph data using React Query
  const { data: dashboardGraphData, isFetching: isFetchingGraph } = useQuery({
    queryKey: ["dashboardGraphData", dashdate],
    queryFn: async () => {
      // Remove stale queries to prevent memory leaks
      queryClient.removeQueries({
        queryKey: ["dashboardGraphData"],
        exact: false,
        predicate: (query) => {
          const [key, dates] = query.queryKey;
          return (
            key === "dashboardGraphData" &&
            JSON.stringify(dates) !== JSON.stringify(dashdate)
          );
        },
      });

      // Fetch and transform the data
      const response = await getDashboardGraphData({
        startdate: dashdate[0],
        enddate: dashdate[1],
      });
      return transformData(response.data);
    },
    staleTime: 1000 * 60 * 15, // Cache for 15 minutes
    gcTime: 1000 * 60 * 15, // Garbage collect after 15 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  // Fetch dashboard metric data (for Meta, Google, AdSpend platforms)
  const { data: dashboardMetricData, isFetching: isMetricFetching } = useQuery({
    queryKey: ["dashboardMetricData", dashdate],
    queryFn: async () => {
      // Clean up old queries
      queryClient.removeQueries({
        queryKey: ["dashboardMetricData"],
        exact: false,
        predicate: (query) => {
          const [key, dates] = query.queryKey;
          return (
            key === "dashboardMetricData" &&
            JSON.stringify(dates) !== JSON.stringify(dashdate)
          );
        },
      });

      // Fetch and format the data
      const response = await getDashboardMetricData({
        startdate: dashdate[0],
        enddate: dashdate[1],
      });
      return formatMetricDataResponse(response.data);
    },
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  // Fetch dashboard traffic data
  const { data: dashboardTrafficData, isFetching: isTrafficDataFetching } =
    useQuery({
      queryKey: ["dashboardTrafficData", dashdate],
      queryFn: async () => {
        // Clean up old queries
        queryClient.removeQueries({
          queryKey: ["dashboardTrafficData"],
          exact: false,
          predicate: (query) => {
            const [key, dates] = query.queryKey;
            return (
              key === "dashboardTrafficData" &&
              JSON.stringify(dates) !== JSON.stringify(dashdate)
            );
          },
        });

        // Fetch and transform the data
        const response = await getDashboardTrafficData({
          startdate: dashdate[0],
          enddate: dashdate[1],
        });
        return transformTrafficData(response.data);
      },
      staleTime: 1000 * 60 * 15,
      gcTime: 1000 * 60 * 15,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      onError: (error) => {
        return error.response?.data?.message || error.message || "Failed";
      },
    });

  // Effect to handle date changes and calculate comparison dates
  useEffect(() => {
    // Only proceed if we have both start and end dates
    if (dashdate.length === 2) {
      // Calculate the "Compare To" dates based on the selected date range
      calculateCompareToDates(dashdate[0], dashdate[1]);
    }
  }, [dashdate]);

  /**
   * Calculate comparison date range based on selected dates
   * The comparison period equals the selected period but shifted backwards
   * @param {string} startDate - Start date of selected range
   * @param {string} endDate - End date of selected range
   */
  const calculateCompareToDates = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Calculate the number of days in the selected range
    const diffDays = (end - start) / (1000 * 60 * 60 * 24);

    // Calculate the comparison period (same duration, shifted back)
    const compareStart = new Date(start);
    compareStart.setDate(compareStart.getDate() - diffDays - 1);

    const compareEnd = new Date(end);
    compareEnd.setDate(compareEnd.getDate() - diffDays - 1);

    // Format dates for display
    const dateFormatter = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    setCompareToDates([
      dateFormatter.format(compareStart),
      dateFormatter.format(compareEnd),
    ]);
  };

  // Date picker popup handlers
  const openPopup = () => {
    setPopupOpen(true);
  };

  const closePopup = () => {
    setPopupOpen(false);
  };

  const updateSelectedDates = (dates) => {
    setSelectedDates(dates);
    closePopup();
  };

  const cancelSelectedDates = () => {
    setSelectedDates([]);
  };

  const [showPartialData, setShowPartialData] = useState(false);
  const isLoading =
    isFetchingGraph || isTrafficDataFetching || isMetricFetching;

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPartialData(true);
    }, 7000);

    // Clear timeout if all data loads before 7 seconds
    if (!isLoading) {
      clearTimeout(timer);
    }

    return () => clearTimeout(timer);
  }, [isLoading]);

  // Use this in your render logic
  const shouldShowData = !isLoading || showPartialData;

  return (
    <div className="dashboard-container">
      <Header
        title={"Dashboard"}
        RightCustomComponent={
          <div
            style={{ minWidth: "fit-content" }}
            className="multi-date-selected"
          >
            <DatePicker
              openPopup={openPopup}
              date={dashdate}
              selectedDates={selectedDates}
              isPopupOpen={isPopupOpen}
              closePopup={closePopup}
              updateSelectedDates={updateSelectedDates}
              cancelSelectedDates={cancelSelectedDates}
              setDate={setDashDate}
            />
            <div className="inside-compare-container">
              <strong>Compare To :</strong>{" "}
              {compareToDates.length === 2
                ? `${compareToDates[0]} - ${compareToDates[1]}`
                : "Loading..."}
            </div>
          </div>
        }
      />

      {/* {refreshCount && refreshCount >= 95 ? <ErrorPage /> : null} */}
      {!shouldShowData ? (
        // Show loading skeleton while data is being fetched
        <FinalDashboardSectionLoader />
      ) : (
        <div className="dashboard-body-section">
          {/* Error handling based on refresh count */}
          {/* Show warning error when refresh count is between 90-99 */}
          {refreshCount >= 90 && refreshCount < 100 && (
            <div className="error-in-page" style={{ top: "0", zIndex: "97" }}>
              <ErrorPage1 />
            </div>
          )}

          {/* Show critical error when refresh count reaches 100 */}
          {refreshCount >= 100 && (
            <div className="error-in-page" style={{ top: "0", zIndex: "97" }}>
              <ErrorPage2 />
            </div>
          )}

          {/* Only render dashboard content if refresh count is below 100 */}
          {refreshCount < 100 && (
            <Suspense fallback={<FinalDashboardSectionLoader />}>
              {/* Overall Dashboard Section - Always displayed first */}
              {dashboardGraphData && (
                <DashboardSection
                  title="Overall"
                  graphData={dashboardGraphData}
                  dashdate={dashdate}
                />
              )}

              {/* Platform-specific Dashboard Sections (Meta, Google, AdSpend) */}
              {dashboardMetricData &&
                dashboardMetricData?.length > 0 &&
                dashboardMetricData.map((section, i) => {
                  // Skip sections without data
                  if (!section?.data) return null;

                  // Render Meta section only if account is present
                  if (section.title === "meta" && section.accountPresent) {
                    return (
                      <DashboardSection
                        key={i}
                        title="Meta"
                        graphData={section.data}
                        dashdate={dashdate}
                      />
                    );
                  }

                  // Render Google section only if account is present
                  if (section.title === "google" && section.accountPresent) {
                    return (
                      <DashboardSection
                        key={i}
                        title="Google"
                        graphData={section.data}
                        dashdate={dashdate}
                      />
                    );
                  }

                  // Render AdSpend section
                  if (section.title === "adspend") {
                    return (
                      <DashboardSection
                        key={i}
                        title="AdSpend"
                        graphData={section.data}
                        dashdate={dashdate}
                      />
                    );
                  }

                  return null;
                })}

              {/* Traffic Analytics Section - Rendered last */}
              {dashboardTrafficData && (
                <DashboardSection
                  title="Others"
                  graphData={dashboardTrafficData}
                  dashdate={dashdate}
                />
              )}
            </Suspense>
          )}
        </div>
      )}
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
export default React.memo(Dashboard);
