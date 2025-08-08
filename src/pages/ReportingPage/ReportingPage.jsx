import React, { Suspense, useEffect, useState } from "react";
import { AreaChart } from "../../components";

import "./styles.css";

import ReportDetails from "./ReportDetails";
import LastReport from "./LastReport";
import { useDispatch, useSelector } from "react-redux";
import { setDate } from "../../redux/reducers/dateSlice";
import { setAttribute } from "../../redux/reducers/attributeSlice";
import {
  fetchTrafficSources,
  setTrafficSource,
} from "../../redux/reducers/trafficSourceSlice";
import useFilterData from "../../hooks/useFilterData";
import CutomizeColumns from "../../components/Cutomize/CutomizeColumns";
import { ErrorPage2, ErrorPage1 } from "../../components/errorPages/ErrorPage";
import Journey from "./Journey";
import Tooltips from "./Tooltips";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getReportingGraphData } from "../../services/api/graphDataApis";
import {
  getTableCompareData,
  getTableData,
} from "../../services/api/tableDataApis";
import {
  setFilterText,
  setSelectedAdList,
} from "../../redux/reducers/tableDataSlice";
import Loader from "../../components/loadingComponent/Loader";
import CustomerPathModal from "../../components/adBreakdown/CustomerPathModal";
import { getCustomerJourneyData } from "../../services/api/customerJourneyApis";
import Header from "../../components/CommonPageHeader/Header";
import useReportingTableSyncHelper from "../../hooks/useReportingTableSyncHelper";
import useRefreshCount from "../../hooks/useRefreshCount";
import "../../components/adBreakdown/AdBreakdownModal.css";
const AdBreakdownModal = React.lazy(() =>
  import("../../components/adBreakdown/AdBreakdownModal")
);
const ReportingPage = () => {
  const { columnConfigs } = useSelector((state) => state.customizeColumns);

  // this "useReportingTableSyncHelper" hook is useful for -
  // 1.syncing top and bottom table on reporting page
  //2. for syncing width of all tables in reporting page
  useReportingTableSyncHelper(columnConfigs);

  const { trafficSource } = useSelector((state) => state.trafficSource);
  const [newDate, setNewDate] = useState();

  const { attribute } = useSelector((state) => state.attribute);

  const { date } = useSelector((state) => state.date);

  const { comparedate } = useSelector((state) => state.date);

  const {
    selectedTableProducts,
    selectedAdList,
    filterText,
    clickHandling,
    windowAttribution,
    toggleState,
  } = useSelector((state) => state.table);

  const dispatch = useDispatch();

  // const [filterText, setFilterText] = useState(() => {
  //   return localStorage.getItem("filterText") || "";
  // });
  const [newFilterData, setnewFilteredData] = useState(null);

  const [isPopupOpentwo, setPopupOpentwo] = useState(false);

  const closePopupJorney = () => {
    // setCurrentadid(null);
    setPopupOpentwo(false);
  };

  const { filterData } = useFilterData();
  const { journey } = useSelector((state) => state.journeySlice);
  const isOpen = useSelector((state) => state.adBreakdown.showAdBreakdown);
  const isCustomerPathOpen = useSelector(
    (state) => state.adBreakdown.showCustomerPath
  );
  // const [toggle, setToggle] = useState(false);
  // const [selectedAdList, setSelectedAdList] = useState(() => {
  //   return localStorage.getItem("selectedAdList") || "";
  // });

  const queryClient = useQueryClient();

  console.log(selectedTableProducts, "selectedTableProducts");

  const selectedProductValues =
    selectedTableProducts?.map((product) => product.value) || [];

  const { data: tableDataa, isFetching: tableDataFetching } = useQuery({
    queryKey: [
      "tableDataa",
      date,
      attribute,
      trafficSource,
      clickHandling,
      windowAttribution,
      selectedProductValues,
    ],
    queryFn: async () => {
      // Remove old queries logic...
      queryClient.removeQueries({
        queryKey: ["tableDataa"],
        exact: false,
        predicate: (query) => {
          const [key, dates, attr, source, clickh, windowa, products] =
            query.queryKey;
          return (
            key === "tableDataa" &&
            (JSON.stringify(dates) !== JSON.stringify(date) ||
              attr !== attribute ||
              source !== trafficSource ||
              clickh !== clickHandling ||
              windowa !== windowAttribution ||
              JSON.stringify(products) !==
                JSON.stringify(selectedProductValues))
          );
        },
      });

      const response = await getTableData({
        startdate: date[0],
        enddate: date[1],
        attribute: attribute,
        trafficSource: trafficSource,
        click_type: clickHandling,
        window: windowAttribution,
        product: selectedProductValues,
      });
      return response.data;
    },
    enabled: true, // Always enable the query
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  useEffect(() => {
    dispatch(fetchTrafficSources());
  }, [fetchTrafficSources]);

  const { data: tableDataComparee, isFetching: isFetchingTablee } = useQuery({
    queryKey: [
      "tableDataComparee",
      comparedate,
      attribute,
      trafficSource,
      clickHandling,
      windowAttribution,
    ],
    queryFn: async () => {
      // Remove all old queries for this data type except the current one
      queryClient.removeQueries({
        queryKey: ["tableDataComparee"],
        exact: false,
        predicate: (query) => {
          const [key, dates, attr, source, clickh, windowa] = query.queryKey;
          return (
            (key === "tableDataComparee" &&
              (JSON.stringify(dates) !== JSON.stringify(comparedate) ||
                attr !== attribute ||
                source !== trafficSource)) ||
            clickh !== clickHandling ||
            windowa !== windowAttribution
          );
        },
      });

      const response = await getTableCompareData({
        startdate: comparedate[0],
        enddate: comparedate[1],
        attribute: attribute,
        trafficSource: trafficSource,
        click_type: clickHandling,
        window: windowAttribution,
      });

      return response.data;
    },
    enabled: toggleState === true, // This controls when the query runs
    staleTime: 1000 * 60 * 15, // 15 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  const { data: custJrData, isFetching: custjrloading } = useQuery({
    queryKey: ["customerJourneydata", date],
    queryFn: async () => {
      // Remove all old queries for this data type except the current one
      queryClient.removeQueries({
        queryKey: ["customerJourneydata"],
        exact: false,
        predicate: (query) => {
          const [key, dates] = query.queryKey;

          return (
            key === "customerJourneydata" &&
            JSON.stringify(dates) !== JSON.stringify(date)
          );
        },
      });

      const response = await getCustomerJourneyData({
        startdate: date[0],
        enddate: date[1],
      });

      return response.data;
    },
    enabled: isCustomerPathOpen,
    staleTime: 1000 * 60 * 15, // 15 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  useEffect(() => {
    const combinedData = [];
    // Check and push tableDataa
    if (
      typeof tableDataa === "object" &&
      tableDataa !== null &&
      Object.keys(tableDataa).length > 0
    ) {
      let finalTableData = tableDataa;

      if (tableDataa?.campaign?.length !== 0 && filterText.trim() !== "") {
        finalTableData = filterData(selectedAdList, filterText.trim());
      }
      combinedData.push(finalTableData);
    }
    // Ensure tableDataComparee is pushed correctly
    if (
      toggleState &&
      typeof tableDataComparee === "object" &&
      tableDataComparee !== null &&
      Object.keys(tableDataComparee).length > 0
    ) {
      let finalTableData = tableDataComparee;

      if (
        tableDataComparee?.campaign?.length !== 0 &&
        filterText.trim() !== ""
      ) {
        finalTableData = filterData(selectedAdList, filterText.trim());
      }
      combinedData.push(finalTableData);
    } else {
      console.warn(
        "⚠️ tableDataComparee is missing or empty:",
        tableDataComparee
      );
    }
    // Add final debug log before updating state
    // console.log("Final combinedData before state update:", combinedData);

    setnewFilteredData(combinedData);
  }, [tableDataa, tableDataComparee, toggleState]);

  const { data: graphDataa, isFetching: isFetching } = useQuery({
    queryKey: ["graphDataa", date],
    queryFn: async () => {
      queryClient.removeQueries({
        queryKey: ["graphDataa"],
        exact: false,
        predicate: (query) => {
          const [key, dates] = query.queryKey;
          return (
            key === "graphDataa" &&
            JSON.stringify(dates) !== JSON.stringify(date)
          );
        },
      });

      const response = await getReportingGraphData({
        startdate: date[0],
        enddate: date[1],
      });
      // Transform data immediately after fetching
      return response.data;
    },
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    // Error handling similar to your Redux implementation
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  const { refreshCount } = useRefreshCount();

  // console.log('userCustomColumnuserCustomColumn', userCustomColumn)
  // const columnConfigs2 = userCustomColumn ? [...columnConfigs, ...userCustomColumn] : columnConfigs

  // Effect to handle refiltering when date changes or when tableData changes
  useEffect(() => {
    // Skip if data is not loaded yet or is still loading
    if (!tableDataa || tableDataFetching) return;
    // Effect to handle refiltering when date changes or when tableData changes

    // Only apply filter if we have both a non-empty filterText AND a selectedAdList
    if (filterText?.trim() !== "" && selectedAdList) {
      // Create a fresh instance of filterData with the latest tableDataa
      const { filterData } = useFilterData(tableDataa);

      // Apply the filter with the current filterText and selectedAdList
      const filteredData = filterData(selectedAdList, filterText.trim());

      // Set the filtered data
      setnewFilteredData([filteredData, tableDataComparee]);

      console.log("Filter applied on data change:", {
        filterText: filterText.trim(),
        selectedAdList,
        filteredDataLength: filteredData?.campaign?.length,
      });
    } else {
      // No filter text or no selected filter type, use the original data
      setnewFilteredData([tableDataa, tableDataComparee]);
      console.log("No filter applied, using original data");
    }
  }, [tableDataa, tableDataComparee]);

  return (
    <>
      {typeof isOpen === "string" && (
        <Suspense
          fallback={
            <div>
              <Loader />
            </div>
          }
        >
          <AdBreakdownModal />
        </Suspense>
      )}
      {isCustomerPathOpen && (
        <CustomerPathModal
          custJrData={custJrData}
          isCustomerPathOpen={isCustomerPathOpen}
        />
      )}
      <div className="profile-container">
        {/* Header */}
        <Header title={"Reporting"} />

        {journey ? (
          <div className="profile-body-section">
            {refreshCount >= 90 && refreshCount < 100 && (
              <div
                className="error-in-page"
                style={{
                  top: "0",
                  zIndex: "97",
                  marginBottom: "40px",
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
                  marginBottom: "40px",
                  marginLeft: "-10px",
                }}
              >
                <ErrorPage2 />
              </div>
            )}
            {refreshCount < 100 && (
              <Journey
                setNewDate={setNewDate}
                isPopupOpentwo={isPopupOpentwo}
                setPopupOpentwo={setPopupOpentwo}
                closePopupJorney={closePopupJorney}
              />
            )}
          </div>
        ) : (
          <div className="profile-body-section">
            {refreshCount >= 90 && refreshCount < 100 && (
              <div
                className="error-in-page"
                style={{
                  top: "0",
                  zIndex: "97",
                  marginBottom: "40px",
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
                  marginBottom: "40px",
                  marginLeft: "-10px",
                }}
              >
                <ErrorPage2 />
              </div>
            )}
            {refreshCount < 100 && (
              <div className="graph-card">
                <AreaChart
                  // graphData={graphData}
                  graphDataa={graphDataa}
                  isFetching={isFetching}
                  setSelectedAdList={setSelectedAdList}
                  setFilterText={setFilterText}
                />
                {/* <div className="report-head">
            <div className="sales">
              <p className="yellow"></p>
              <p>Sales</p>
            </div>
            <div className="revenue">
              <p className="orange"></p>
              <p>Revenue</p>
            </div>
          </div> */}
                {/* <button className="configure-button">Show Configure Report</button> */}
              </div>
            )}
            {/* <button onClick={handleClick}>Click</button> */}
            {refreshCount < 100 && <CutomizeColumns />}
            {refreshCount < 100 && (
              <div
                className="report-table-card"
                // REPORT TABLE HERE
              >
                <Tooltips columnConfigs={columnConfigs} />

                <LastReport
                  columnConfigs={columnConfigs && columnConfigs}
                  setFilterText={setFilterText}
                  filterText={filterText}
                  setFilteredData={setnewFilteredData}
                  tableDataa={tableDataa}
                  tableDataComparee={tableDataComparee}
                  tableDataFetching={tableDataFetching}
                  isFetchingTablee={isFetchingTablee}
                  setDate={setDate}
                  attribute={attribute}
                  setAttribute={setAttribute}
                  trafficSource={trafficSource}
                  setTrafficSource={setTrafficSource}
                  setSelectedAdList={setSelectedAdList}
                  selectedAdList={selectedAdList}
                  maindata={newFilterData}
                />

                <ReportDetails
                  columnConfigs={columnConfigs || []}
                  className="main-child"
                  filterText={filterText}
                  filteredData={newFilterData}
                  tableDataa={tableDataa}
                  tableDataFetching={tableDataFetching}
                  isFetchingTablee={isFetchingTablee}
                  trafficSource={trafficSource}
                  selectedAdList={selectedAdList}
                  isPopupOpentwo={isPopupOpentwo}
                  setPopupOpentwo={setPopupOpentwo}
                  closePopupJorney={closePopupJorney}
                />
                <p style={{ color: "white", fontSize: "0.8rem" }}>
                  <sup>*</sup> &nbsp; Field calculated on T+1 Day
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default ReportingPage;
