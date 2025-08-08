import React, { useEffect, useState } from "react";
import ColTrafCampDateComp from "./ColTrafCampDateComp";

import LeftTable from "./LeftTable";
import CohortTable from "./CohortTable";
import SalesVelocityGraph from "./SalesVelocityGraph";
import SalesVelocityTable from "./SalesVelocityTable";
import {
  fetchPredictiveTableData,
  fetchSalesVelocityTableData,
  setSelectedCampaign,
  setTrafficPredictive,
} from "../../redux/reducers/predictiveBehaviorSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  getCohortTableData,
  getSalesVelocityTable,
  getPredictiveTable,
} from "../../services/api/predictiveBehaviorApis";
import { cohortTableData } from "../../redux/reducers/predictiveBehaviorCohortTableSlice";
import { ErrorPage2, ErrorPage1 } from "../../components/errorPages/ErrorPage";
import { CohortTableLoader } from "../../components/loadingComponent/SkeletonLoader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import FeatureAccessHoc from "../../components/FeatureAccess/FeatureAccessHoc";
import Header from "../../components/CommonPageHeader/Header";
import useRefreshCount from "../../hooks/useRefreshCount";

const PredictiveBehavior = () => {
  // Initial check for trafficSource in localStorage
  const [selectedId, setSelectedId] = useState("");
  // Retrieve state from localStorage or default to "monthly"
  const [timeInterval, setTimeInterval] = useState(() => {
    return localStorage.getItem("timeInterval") || "monthly";
  });

  useEffect(() => {
    localStorage.setItem("timeInterval", timeInterval);
  }, [timeInterval]);

  const [isPredictive, setIsPredictive] = useState(true);
  console.log("isPredictive", isPredictive);

  useEffect(() => {
    const savedTrafficSource = localStorage.getItem("trafficSource");
    if (!savedTrafficSource) {
      // If no trafficSource in localStorage, set default value "Facebook"
      localStorage.setItem("trafficSource", "Facebook");
    }
  }, []);
  const { currentClient } = useSelector((state) => state.agency);
  const { trafficSource } = useSelector((state) => state.predictiveData);
  console.log("traffic source ", trafficSource);
  // Local state to track trafficSource and set it from localStorage
  const [trafficSources, setTrafficSource] = useState(() => {
    return localStorage.getItem("trafficSource") || "Facebook"; // Default to "Facebook" if nothing is found
  });

  const { refreshCount } = useRefreshCount()
  // Retrieve state from localStorage or default to false
  const [isZeroDayIncluded, setIsZeroDayIncluded] = useState(() => {
    return JSON.parse(localStorage.getItem("isZeroDayIncluded")) || false;
  });

  useEffect(() => {
    localStorage.setItem(
      "isZeroDayIncluded",
      JSON.stringify(isZeroDayIncluded)
    );
  }, [isZeroDayIncluded]);

  const handleToggle = () => {
    setIsZeroDayIncluded((prev) => !prev);
  };
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { behaviourdate } = useSelector((state) => state.date);

  // const { salesVelocityTableData, isVelocityFetching, isFetching, error } =
  //   useSelector((state) => state.predictiveData);

  // Fetching Sales Velocity Table Data
  // useEffect(() => {
  //   if (
  //     behaviourdate &&
  //     behaviourdate.length === 2 &&
  //     behaviourdate[0] !== undefined &&
  //     behaviourdate[1] !== undefined
  //   ) {
  //     let data = {
  //       startdate: behaviourdate[0],
  //       enddate: behaviourdate[1],
  //       channel: trafficSource,
  //       include_dayzero: isZeroDayIncluded,
  //     };
  //     if (trafficSource !== "all") {
  //       data = { ...data, channel: trafficSource };
  //     }
  //     if (selectedId !== "all" && selectedId !== "") {
  //       data = { ...data, campaign: selectedId };
  //     }
  //     dispatch(fetchSalesVelocityTableData(data));
  //   }
  // }, [
  //   behaviourdate,
  //   currentClient,
  //   trafficSource,
  //   selectedId,
  //   isZeroDayIncluded,
  //   dispatch,
  // ]);

  const {
    data: salesVelocityTableData,
    isFetching: isVelocityFetching,
    error,
  } = useQuery({
    queryKey: [
      "salesVelocityTableData",
      behaviourdate,
      trafficSource,
      selectedId,
      isZeroDayIncluded,
    ],
    queryFn: async () => {
      // Remove all previous salesVelocityTableData queries
      queryClient.removeQueries({
        queryKey: ["salesVelocityTableData"],
        exact: false,
        predicate: (query) =>
          query.queryKey[0] === "salesVelocityTableData" &&
          JSON.stringify(query.queryKey) !==
          JSON.stringify([
            "salesVelocityTableData",
            behaviourdate,
            trafficSource,
            selectedId,
            isZeroDayIncluded,
          ]),
      });

      const requestData = {
        startdate: behaviourdate[0],
        enddate: behaviourdate[1],
        channel: trafficSource,
        include_dayzero: isZeroDayIncluded,
      };

      if (trafficSource !== "all") {
        requestData.channel = trafficSource;
      }
      if (selectedId !== "all" && selectedId !== "") {
        requestData.campaign = selectedId;
      }
      // if (selectedId !== "all" && selectedId !== "") {
      //   requestData = { ...requestData, campaign: selectedId };
      // }

      const response = await getSalesVelocityTable(requestData);
      return response.data; // Transform if necessary
    },
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  // Fetching Predictive Table Data
  useEffect(() => {
    if (
      behaviourdate &&
      behaviourdate.length === 2 &&
      behaviourdate[0] !== undefined &&
      behaviourdate[1] !== undefined
    ) {
      let data = {
        startdate: behaviourdate[0],
        enddate: behaviourdate[1],
        channel: trafficSource,
      };
      if (trafficSource !== "all") {
        dispatch(fetchPredictiveTableData(data));
      }
    }
  }, [behaviourdate, trafficSource, dispatch, currentClient]);

  // Handle trafficSource change and update localStorage
  // const handleTrafficSourceChange = (event) => {
  //   const selectedTrafficSource = event.target.value;
  //   setTrafficSource(selectedTrafficSource); // Update state
  //   localStorage.setItem("trafficSource", selectedTrafficSource); // Persist in localStorage
  // };

  // useEffect(() => {
  //   let data = {
  //     startdate: behaviourdate[0],
  //     enddate: behaviourdate[1],
  //     interval: timeInterval,
  //     channel: trafficSource,
  //   };

  //   if (trafficSource !== "all") {
  //     data = { ...data, channel: trafficSource };
  //   }
  //   if (selectedId !== "all" && selectedId !== "") {
  //     data = { ...data, campaign: selectedId };
  //   }

  //   dispatch(cohortTableData(data)); // Pass required parameters
  // }, [
  //   dispatch,
  //   behaviourdate,
  //   trafficSource,
  //   selectedId,
  //   timeInterval,
  //   currentClient,
  // ]);

  const {
    data: tableData,
    isFetching: isFetching,
    error: err,
    isError,
  } = useQuery({
    queryKey: [
      "cohortTableData",
      behaviourdate,
      timeInterval,
      trafficSource,
      selectedId,
    ],
    queryFn: async () => {
      // Remove all previous cohortTableData queries
      queryClient.removeQueries({
        queryKey: ["cohortTableData"],
        exact: false,
        predicate: (query) =>
          query.queryKey[0] === "cohortTableData" &&
          JSON.stringify(query.queryKey) !==
          JSON.stringify([
            "cohortTableData",
            behaviourdate,
            timeInterval,
            trafficSource,
            selectedId,
          ]),
      });

      const requestData = {
        startdate: behaviourdate[0],
        enddate: behaviourdate[1],
        interval: timeInterval,
        channel: trafficSource,
      };

      if (trafficSource !== "all") {
        requestData.channel = trafficSource;
      }
      if (selectedId !== "all" && selectedId !== "") {
        requestData.campaign = selectedId;
      }
      // if (selectedId !== "all" && selectedId !== "") {
      //   requestData = { ...requestData, campaign: selectedId };
      // }
      const response = await getCohortTableData(requestData);
      return response.data; // Transform if necessary
    },
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  return (
    <div className="profile-container">
      {/* Header Section */}
      <Header title={"Behaviour"} />

      {/* Body Section */}
      <div className="profile-body-section-behaviour">
        <div className="behaviour-table-card">
          <ColTrafCampDateComp
            style={{ position: "sticky" }}
            setSelectedId={setSelectedId}
            setTimeInterval={setTimeInterval}
            timeInterval={timeInterval}
            isPredictive={isPredictive}
            selectedId={selectedId}
          // tableData={tableData}
          />
        </div>

        {refreshCount >= 90 && refreshCount < 100 && (
          <div
            className="error-in-page"
            style={{
              top: "0",
              zIndex: "97",
              marginTop: "15px",
              marginBottom: "30px",
              marginLeft: "-10px",
            }}
          >
            <ErrorPage1 />
          </div>
        )}

        {refreshCount >= 100 && (
          <div
            className="error-in-page"
            style={{
              top: "0",
              zIndex: "97",
              marginTop: "15px",
              marginBottom: "30px",
              marginLeft: "-10px",
            }}
          >
            <ErrorPage2 />
          </div>
        )}

        {/* <div
            className="error-in-page"
            style={{ position: "sticky", top: "0", zIndex: "97",marginTop:"15px",marginBottom:"30px"}}
          >
                <ErrorPage /> 
             
          </div>   */}

        {refreshCount < 100 && (
          <div
            className="behaviour-container"
            style={{
              flexDirection: "column",
              alignItems: "center",
              // width: "100%",
              gap: "20px",
            }}
          >
            <h4 className="sales-vel-title">
              New Customer Cohert{" "}
              <span
                style={{
                  color: "#fff",
                  fontSize: "8px",
                }}
              >
                ( Last Click )
              </span>
            </h4>
            <div
              className="behaviour-container"
              style={{
                margin: "0 0 15px 0",
                padding: "0",
                width: "100%",
                borderRadius: "0",
              }}
            >
              <LeftTable tableData={tableData} isFetching={isFetching} />
              <CohortTable tableData={tableData} isFetching={isFetching} />
            </div>
          </div>
        )}

        {/* Graph and Sales Velocity Table Section */}
        {refreshCount < 100 && (
          <div
            className="behaviour-container"
            style={{ flexDirection: "column", gap: "20px" }}
          >
            {/* {isVelocityFetching ? (
              <SalesVelocityGraphLoader />
            ) : ( */}
            <SalesVelocityGraph
              traffic={salesVelocityTableData?.traffic}
              value={salesVelocityTableData?.value}
              isZeroDayIncluded={isZeroDayIncluded}
              handleToggle={handleToggle}
              isVelocityFetching={isVelocityFetching}
              salesVelocityTableData={salesVelocityTableData}
            />
            {/* )
             } */}
            {isVelocityFetching ? (
              <CohortTableLoader />
            ) : (
              <SalesVelocityTable
                salesVelocityTableData={salesVelocityTableData}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// for checking if user plan has access to this page or not
const CheckFeatureAccess = FeatureAccessHoc(PredictiveBehavior, "BEHAVIOUR");

export default CheckFeatureAccess;

