import React, { useEffect, useState } from "react";
import "./styles.css"; // Keep this for other styling
import { setJourney } from "../../redux/reducers/graphDataSlice";
import { IoIosArrowBack } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { DatePicker } from "../../components";
import { setJourneyDate } from "../../redux/reducers/dateSlice";
import { journeyData, setJourneys } from "../../redux/reducers/journeySlice";
import DataTable from "react-data-table-component"; // Import the DataTable component
import { getInteration } from "../../services/api/saleInteractionApis";
import SearchJourneyInput from "./SearchJourneyInput"; // Import the new search component
import { fetchTrackId } from "../../services/api/userJourneyApis";
import { setUserdata } from "../../redux/reducers/userJourneySlice";
import UserJourney from "./UserJourney";
import ExportSalesReport from "./ExportSalesReport";
import { skeletonLoader } from "../../components/loadingComponent/SkeletonLoader";
import "react-tooltip/dist/react-tooltip.css";
import { Tooltip } from "react-tooltip";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { setJourneyView } from "../../redux/reducers/tableDataSlice";
import MarketingDashboardGraph from "./MarketingDashboardGraph";
import { getCustomerJourneyData } from "../../services/api/customerJourneyApis";
import {
  setSalesFilterText,
  setSalesFilterType,
  setTrafficSourceSalesJourney,
} from "../../redux/reducers/trafficSourceSlice";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";
import CommonTableDropdown from "../../components/CommonTableDropdown";

function Journey({
  isPopupOpentwo,
  setNewDate,
  setPopupOpentwo,
  closePopupJorney,
}) {
  const dispatch = useDispatch();
  // const [filterText, setFilterText] = useState(""); // State to hold the filter text
  const { journeydate } = useSelector((state) => state.date);
  const { currentClient } = useSelector((state) => state.agency);
  const [isPopupOpen, setPopupOpen] = useState(false);
  const openPopup = () => setPopupOpen(true);
  const closePopup = () => setPopupOpen(false);
  const [timeInterval, setTimeInterval] = useState("weekly");
  // const [trafficSource, setTrafficSource] = useState(() => {
  //   return localStorage.getItem("sales_trafficSource") || "All";
  // });
  // State to track selected traffic source

  // const { trafficSourceSalesJourney, salesFilterText, salesFilterType } =
  //   useSelector((state) => state.trafficSource);

  const userjrneydata = useSelector((state) => state.userJourney);

  const { journeyView } = useSelector((state) => state.table);

  // const maindata = useSelector((state) => state.journeySlice.data);
  // const loading = useSelector((state) => state.journeySlice.isFetching);
  // useEffect(() => {
  //   localStorage.setItem("sales_trafficSource", trafficSource);
  // }, [trafficSource]);

  const handleTrafficSourceChange = (e) => {
    let selectedTrafficSource = e.target.value;
    dispatch(setTrafficSourceSalesJourney(selectedTrafficSource));
  };

  useEffect(() => {
    setNewDate((prev) => !prev);
  }, [journeydate, dispatch]);

  const queryClient = useQueryClient();

  // const { data: maindata, isFetching: loading } = useQuery({
  //   queryKey: ["salesJourneydata", journeydate, trafficSourceSalesJourney], // Added trafficSource to query key
  //   queryFn: async () => {
  //     // Remove all old queries for this data type except the current one
  //     queryClient.removeQueries({
  //       queryKey: ["salesJourneydata"],
  //       exact: false,
  //       predicate: (query) => {
  //         const [key, dates, source] = query.queryKey;
  //         return (
  //           key === "salesJourneydata" &&
  //           (JSON.stringify(dates) !== JSON.stringify(journeydate) ||
  //             source !== trafficSourceSalesJourney)
  //         );
  //       },
  //     });

  //     const response = await getInteration({
  //       startdate: journeydate[0],
  //       enddate: journeydate[1],
  //     });

  //     // Dynamic filtering based on trafficSource
  //     if (trafficSourceSalesJourney === "All") {
  //       return response.data; // Return all data without filtering
  //     } else {
  //       // Filter data that matches the selected trafficSource
  //       const filteredData = response.data.filter(
  //         (item) => item.last_adsource === trafficSourceSalesJourney
  //       );
  //       return filteredData; // This will be empty if no matches are found
  //     }
  //   },
  //   enabled: journeyView === "sales",
  //   staleTime: 1000 * 60 * 15, // 15 minutes
  //   gcTime: 1000 * 60 * 15, // 15 minutes
  //   refetchOnWindowFocus: false,
  //   refetchOnMount: false,
  //   onError: (error) => {
  //     return error.response?.data?.message || error.message || "Failed";
  //   },
  // });

  const [filteredData, setFilteredData] = useState([]);

  // Get filter states from Redux
  const { trafficSourceSalesJourney, salesFilterText, salesFilterType } =
    useSelector((state) => state.trafficSource);

  // Combined API query with traffic source filtering
  const { data: maindata, isFetching: loading } = useQuery({
    queryKey: ["salesJourneydata", journeydate],
    queryFn: async () => {
      // Remove old queries to prevent stale data issues
      queryClient.removeQueries({
        queryKey: ["salesJourneydata"],
        exact: false,
        predicate: (query) => {
          const [key, dates] = query.queryKey;
          return (
            key === "salesJourneydata" &&
            JSON.stringify(dates) !== JSON.stringify(journeydate)
          );
        },
      });

      // Make API call
      const response = await getInteration({
        startdate: journeydate[0],
        enddate: journeydate[1],
      });

      return response.data;
    },
    enabled: journeyView === "sales",
    staleTime: 1000 * 60 * 15, // 15 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  // Transform API data - using useMemo to prevent unnecessary recreations
  const transformedData = React.useMemo(
    () =>
      maindata?.map((item) => ({
        order_date: item?.order_date || "__",
        name: item?.name || "__",
        email: item?.email || "__",
        phone: item?.phone || "__",
        total: item?.total || "__",
        first_adsource: item?.first_adsource || "Direct/(none)",
        last_adsource: item?.last_adsource || "Direct/(none)",
        interactions_count: item?.interactions_count || "__",
        id: item?.id || "__",
      })) || [],
    [maindata] // Only recreate when maindata changes
  );

  // Combined filtering function
  useEffect(() => {
    // Ensure we have data to filter
    if (!Array.isArray(transformedData) || !transformedData.length) {
      setFilteredData([]);
      return;
    }

    // Step 1: Apply traffic source filter
    let result = transformedData;
    if (trafficSourceSalesJourney && trafficSourceSalesJourney !== "All") {
      result = result.filter(
        (item) => item.last_adsource === trafficSourceSalesJourney
      );
    }

    // Step 2: Apply text filters (email, phone, name)
    if (salesFilterText && salesFilterText.trim() !== "") {
      const searchText = salesFilterText.trim().toLowerCase();

      result = result.filter((item) => {
        const email = (item.email || "").toLowerCase();
        const phone = (item.phone || "").toLowerCase();
        const name = (item.name || "").toLowerCase();

        switch (salesFilterType) {
          case "email":
            return email.includes(searchText);
          case "phone":
            return phone.includes(searchText);
          case "name":
            return name.includes(searchText);
          default:
            return;
        }
      });
    }

    setFilteredData(result);
  }, [
    transformedData,
    trafficSourceSalesJourney,
    salesFilterText,
    salesFilterType,
  ]);

  const { data: custJrData, isFetching: custjrloading } = useQuery({
    queryKey: ["customerJourneydata", journeydate],
    queryFn: async () => {
      // Remove all old queries for this data type except the current one
      queryClient.removeQueries({
        queryKey: ["customerJourneydata"],
        exact: false,
        predicate: (query) => {
          const [key, dates] = query.queryKey;

          return (
            key === "customerJourneydata" &&
            JSON.stringify(dates) !== JSON.stringify(journeydate)
          );
        },
      });

      const response = await getCustomerJourneyData({
        startdate: journeydate[0],
        enddate: journeydate[1],
      });

      return response.data;
    },
    enabled: journeyView === "journey",
    staleTime: 1000 * 60 * 15, // 15 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) => {
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  const [selectedDates, setSelectedDates] = useState([]);
  const updateSelectedDates = (dates) => {
    setSelectedDates(dates);
    dispatch(setJourneyDate(dates));
    closePopup();
  };

  const cancelSelectedDates = () => {
    setSelectedDates([]);
  };

  // Format the date as "DD MMM YYYY" while preserving the GMT date
  const formatDate = (dateString) => {
    if (!dateString) return "__";

    // Parse the GMT date string
    const parts = dateString.match(/\w+, (\d+) (\w+) (\d+)/);
    if (!parts) return "__";

    // Extract day, month, and year directly from the string
    const day = parts[1];
    const month = parts[2];
    const year = parts[3];

    // Format as "DD MMM YYYY"
    return `${day} ${month} ${year}`;
  };

  // // Transform API data
  // const data = maindata?.map((item) => ({
  //   order_date: item?.order_date || "__",
  //   name: item?.name || "__",
  //   email: item?.email || "__",
  //   phone: item?.phone || "__",
  //   total: item?.total || "__",
  //   first_adsource: item?.first_adsource || "Direct/(none)",
  //   last_adsource: item?.last_adsource || "Direct/(none)",
  //   interactions_count: item?.interactions_count || "__",
  //   id: item?.id || "__",
  // }));

  // // const [filterType, setFilterType] = useState("");
  // const [filteredData, setFilteredData] = useState(data); // Always start with an empty array

  // console.log(data, "data", filteredData, "filterData");

  // Column definitions for the DataTable
  const columns = [
    {
      name: "Date",
      selector: (row) => row.order_date,
      sortable: true,
      sortFunction: (rowA, rowB) => {
        // Parse dates for sorting
        const dateA =
          rowA.order_date !== "__" ? new Date(rowA.order_date) : new Date(0);
        const dateB =
          rowB.order_date !== "__" ? new Date(rowB.order_date) : new Date(0);
        return dateB - dateA; // Descending order
      },
      cell: (row) => (
        <div
          title={formatDate(row.order_date)}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {formatDate(row.order_date)}
        </div>
      ),
    },
    {
      name: "Name",
      selector: (row) => (row.name ? row.name : "__"),
      cell: (row) => (
        <div
          title={row.name ? row.name : "__"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.name ? row.name : "__"}
        </div>
      ),
    },
    {
      name: "Phone",
      selector: (row) => (row.phone ? row.phone : "__"),
      cell: (row) => (
        <div
          title={row.phone ? row.phone : "__"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.phone ? row.phone : "__"}
        </div>
      ),
    },
    {
      name: "Email",
      selector: (row) => (row.email ? row.email : "__"),
      cell: (row) => (
        <div
          title={row.email ? row.email : "__"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.email ? row.email : "__"}
        </div>
      ),
    },

    {
      name: "Origin Source",
      selector: (row) =>
        row.first_adsource ? row.first_adsource : "Direct/(none)",
      cell: (row) => (
        <div
          title={row.first_adsource ? row.first_adsource : "Direct/(none)"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.first_adsource ? row.first_adsource : "Direct/(none)"}
        </div>
      ),
    },
    {
      name: "Last Source",
      selector: (row) =>
        row.last_adsource ? row.last_adsource : "Direct/(none)",
      cell: (row) => (
        <div
          title={row.last_adsource ? row.last_adsource : "Direct/(none)"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.last_adsource ? row.last_adsource : "Direct/(none)"}
        </div>
      ),
    },
    {
      name: "Total",
      selector: (row) => (row.total ? row.total : "__"),
      cell: (row) => (
        <div
          title={row.total ? row.total : "__"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.total ? row.total : "__"}
        </div>
      ),
    },
    {
      name: "Total Touchpoint",
      selector: (row) =>
        row.interactions_count ? row.interactions_count : "__",
      cell: (row) => (
        <div
          title={row.interactions_count ? row.interactions_count : "__"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.interactions_count ? row.interactions_count : "__"}
        </div>
      ),
      style: {
        width: "50px", // Set the width for this column
      },
    },

    {
      name: "Customer Journey",
      selector: (row) => (row.id ? row.id : "__"),
      cell: (row) => (
        <div
          title={row.id ? row.id : "__"}
          style={{
            cursor: "pointer",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            textDecoration: "underline", // Adds underline
            color: "#fff", // Initial text color
            transition: "color 0.3s", // Smooth color transition
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#ff7b00")} // Hover color
          onMouseLeave={(e) => (e.currentTarget.style.color = "#fff")}
          onClick={() => handleTrack(row.id)}
        >
          {row.id ? row.id : "__"}
        </div>
      ),
    },
  ];

  // useEffect(() => {
  //   // Whenever maindata changes, reset filteredData
  //   setFilteredData(maindata);
  // }, [maindata]);

  const handleTrack = (values) => {
    fetchTrackId(values)
      .then((data) => {
        //     setUserJourney(data.data);
        console.log("Data fetched:", data.data);
        dispatch(setUserdata(data.data));
        //     dispatch(setSample(""));
        setPopupOpentwo(true);
      })
      .catch((error) => {
        console.error("Error fetching track ID:", error);
      });
  };

  const backhandler = () => {
    dispatch(setJourneys(false));
    dispatch(setSalesFilterText(""));
    dispatch(setSalesFilterType(null));
  };

  const { hasAccess } = useFeatureAccess();
  const CheckCusomerPathAccess = hasAccess("CUSTOMER_PATH");
  useEffect(() => {
    if (!CheckCusomerPathAccess && journeyView === "journey") {
      dispatch(setJourneyView("sales"));
    }
  }, [CheckCusomerPathAccess, journeyView, dispatch]);

  const lastSourceOptions = [
    { value: "All", label: "All" },
    { value: "Facebook", label: "Facebook" },
    { value: "Google", label: "Google" },
    { value: "Social", label: "Social" },
    { value: "Organic", label: "Organic" },
  ];

  return (
    <div className="journey-body">
      {/* Direct/(none) */}
      <button onClick={backhandler} className="back-button">
        <IoIosArrowBack /> Back
      </button>
      <div className="journey">
        <div className="journey-head">
          <div
            className="component p-20"
            style={{
              justifyContent:
                journeyView === "sales" ? "space-around" : "flex-end",
            }}
          >
            {/* Include the SearchJourneyInput component */}
            {journeyView === "sales" && (
              <SearchJourneyInput
                // trafficSource={trafficSourceSalesJourney}
                // filterText={salesFilterText}
                // setFilterText={setSalesFilterText}
                // setFilteredData={setFilteredData}
                // data={data}
                // setFilterType={setSalesFilterType}
                // filterType={salesFilterType}
                filteredData={filteredData}
              />
            )}
            {journeyView === "sales" && (
              <CommonTableDropdown
                label="Last Source"
                options={lastSourceOptions}
                selectedValue={trafficSourceSalesJourney}
                onChange={handleTrafficSourceChange}
                className="select-box-value-trafficSource"
                style={{ border: "1px solid #D5D900" }}
              />
            )}

            <div style={{ marginLeft: "20px" }}>
              <DatePicker
                openPopup={openPopup}
                date={journeydate}
                selectedDates={selectedDates}
                isPopupOpen={isPopupOpen}
                closePopup={closePopup}
                updateSelectedDates={updateSelectedDates}
                cancelSelectedDates={cancelSelectedDates}
                setDate={setJourneyDate}
              />
            </div>

            {/* ExportSalesReport component wrapped inside the Tooltip */}
            <ExportSalesReport
              id="export-report" // Ensure that the button has an id to anchor the tooltip
              salesReportData={transformedData} // Passing the data to ExportSalesReport
            />
          </div>
        </div>

        {/* DataTable for displaying filtered journey data */}
        {loading || custjrloading ? (
          skeletonLoader
        ) : (
          <div style={{ flex: 1, padding: "20px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                marginBottom: "10px",
                marginTop: "10px",
              }}
            >
              <span
                style={{
                  backgroundColor: journeyView === "sales" ? "" : "#3c3c3c",
                  padding: "10px 35px",
                  borderTopRightRadius: "6px",
                  borderTopLeftRadius: "6px",
                  fontSize: "16px",
                  fontWeight: "600",
                  color: journeyView === "sales" ? "#ffff" : "#828282",
                  cursor: "pointer",
                }}
                onClick={() => {
                  dispatch(setJourneyView("sales"));
                }}
              >
                Sales
              </span>
              {hasAccess("CUSTOMER_PATH") && (
                <span
                  style={{
                    backgroundColor: journeyView === "journey" ? "" : "#3c3c3c",
                    padding: "10px 35px",
                    borderTopRightRadius: "6px",
                    borderTopLeftRadius: "6px",
                    fontSize: "16px",
                    fontWeight: "600",
                    color: journeyView === "journey" ? "#ffff" : "#828282",
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    dispatch(setJourneyView("journey"));
                  }}
                >
                  Journey{" "}
                  {/* <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#d5d900",
                  }}
                >
                  ( Beta )
                </span> */}
                </span>
              )}
            </div>
            {journeyView === "sales" ? (
              <DataTable
                columns={columns}
                data={filteredData} // Use filteredData or all data if no filter
                pagination
                highlightOnHover
                responsive
                paginationPerPage={10}
                paginationRowsPerPageOptions={[10, 15, 20, 25, 30]} // Add rows per page options
                customStyles={{
                  headCells: {
                    style: {
                      backgroundColor: "#1b1c1e",
                      color: "#D5D900", // Set column names color to #D5D900
                      fontWeight: "bold",
                      textAlign: "left",
                      padding: "10px",
                    },
                  },
                  cells: {
                    style: {
                      backgroundColor: "#1b1c1e", // Set the table background color to #1b1c1e
                      color: "white !important", // Set text color to white for the cells
                      padding: "10px",
                      textAlign: "left",
                    },
                  },
                  table: {
                    style: {
                      backgroundColor: "#1b1c1e", // Set background color of the table
                      width: "100%",
                      height: "100%",
                    },
                  },
                  pagination: {
                    style: {
                      color: "white !important", // Make pagination text white
                    },
                  },
                  paginationDropdown: {
                    style: {
                      color: "white !important", // Ensure dropdown text color is white
                    },
                  },
                  paginationSelect: {
                    style: {
                      color: "white !important", // Ensure the select options text color is white
                    },
                  },
                  paginationSelectOption: {
                    style: {
                      color: "white !important", // Ensure the options in the dropdown are white
                    },
                  },
                  paginationSelectIcon: {
                    style: {
                      color: "white !important", // Ensure the dropdown arrow icon color is white
                    },
                  },
                }}
              />
            ) : (
              <MarketingDashboardGraph custJrData={custJrData} />
            )}
          </div>
        )}
      </div>
      {userjrneydata?.userdata?.length > 0 && (
        <UserJourney isOpen={isPopupOpentwo} closePopup={closePopupJorney} />
      )}
    </div>
  );
}

export default Journey;
