import React from "react";
import { TbRefresh } from "react-icons/tb";
import "./styles.css";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

const RefreshComp = ({ marginRight }) => {
  const queryClient = useQueryClient();
  const location = useLocation();

  const refreshpage = () => {
    const pathname = location.pathname;

    if (pathname === "/dashboard") {
      queryClient.invalidateQueries({
        queryKey: ["dashboardGraphData"],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ["dashboardMetricData"],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ["dashboardTrafficData"],
        exact: false,
      });
    }

    if (pathname === "/reportingpage") {
      queryClient.invalidateQueries({ queryKey: ["tableDataa"], exact: false });
      queryClient.invalidateQueries({
        queryKey: ["tableDataComparee"],
        exact: false,
      });
      queryClient.invalidateQueries({ queryKey: ["graphDataa"], exact: false });
      queryClient.invalidateQueries({
        queryKey: ["salesJourneydata"],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ["customerJourneydata"],
        exact: false,
      });
    }

    if (pathname === "/creatives") {
      queryClient.invalidateQueries({
        queryKey: ["creativeTableData"],
        exact: false,
      });
    }

    if (pathname === "/ad-breakdown") {
      queryClient.invalidateQueries({
        queryKey: ["breakdownTableData"],
        exact: false,
      });
    }
    if (pathname === "/predictivebehaviour") {
      queryClient.invalidateQueries({
        queryKey: ["salesVelocityTableData"],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ["cohortTableData"],
        exact: false,
      });
    }
    if (location.pathname === "/reporting-heat-map") {
      queryClient.invalidateQueries({
        queryKey: ["demographicData"],
        exact: false,
      });
    }
    if (location.pathname === "/ai-insights") {
      queryClient.invalidateQueries({
        queryKey: ["dailyInsightData"],
        exact: false,
      });
    }
  };

  return (
    <div
      className="refresh-icon"
      onClick={refreshpage}
      style={{ marginRight: marginRight }}
    >
      <TbRefresh />
    </div>
  );
};

export default RefreshComp;
