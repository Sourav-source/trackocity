import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import MiniGraph from "./MiniGraph";

const Dashboardgraph = ({ item, title, index, dashdate }) => {
  const queryClient = useQueryClient();

  // Retrieve cached data from React Query using the same query keys used in parent component
  // This ensures we get the same data without making additional API calls
  const dashboardGraphData = queryClient.getQueryData([
    "dashboardGraphData",
    dashdate,
  ]);
  
  const dashboardMetricData = queryClient.getQueryData([
    "dashboardMetricData",
    dashdate,
  ]);
  
  const dashboardTrafficData = queryClient.getQueryData([
    "dashboardTrafficData",
    dashdate,
  ]);

  // State to store extracted month names from the data
  const [monthNames, setMonthNames] = useState([]);

  // Effect to extract month names based on the title and available data
  useEffect(() => {
    // Handle "Overall" title - extract months from dashboardGraphData
    if (title === "Overall" && dashboardGraphData?.[4]?.data) {
      const extractedMonths = dashboardGraphData[4].data.map((item) => {
        return new Date(item.date).toLocaleString("default", {
          month: "short",
        });
      });
      setMonthNames(extractedMonths);
    } 
    // Handle "Others" title - extract months from dashboardTrafficData
    else if (title === "Others" && dashboardTrafficData?.[0]?.data) {
      const extractedMonths = dashboardTrafficData[0].data.map((i) => {
        return new Date(i.date).toLocaleString("default", { 
          month: "short" 
        });
      });
      setMonthNames(extractedMonths);
    } 
    // Handle all other titles - extract months from dashboardMetricData
    else if (dashboardMetricData) {
      const extractedMonths = dashboardMetricData[0]?.data[0]?.data.map((item) => {
        return new Date(item.date).toLocaleString("default", { 
          month: "short" 
        });
      });
      
      setMonthNames(extractedMonths);
    }
  }, [dashboardGraphData, dashboardMetricData, dashboardTrafficData, title]);

  // Render the MiniGraph component only if required data is available
  // The condition checks for non-null item and existence of dashboardGraphData
  return (
    item !== null &&
    dashboardGraphData && (
      <MiniGraph
        item={item}
        title={title}
        index={index}
        uniquemonths={new Set(monthNames)}
      />
    )
  );
};

// Export with React.memo for performance optimization
// This prevents unnecessary re-renders when props haven't changed
export default React.memo(Dashboardgraph);