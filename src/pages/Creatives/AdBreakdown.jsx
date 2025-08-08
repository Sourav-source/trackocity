import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AdMetricChart from "../../components/charts/AdMetricChart";
import BreakdownTable from "../../components/CreativeComp/BreakdownTable";
import { updateMainCards } from "../../redux/reducers/breakdownSlice";
import { setClearBreakdown } from "../../redux/reducers/metrixSlice";
import { IoIosArrowBack } from "react-icons/io";
import { getBreakDownTableData } from "../../services/api/breakdownTableApis";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CreativeTableLoader } from "../../components/loadingComponent/SkeletonLoader";
import Header from "../../components/CommonPageHeader/Header";

function AdBreakdown() {
  // Redux state selectors for accessing global state
  const { creativesdate } = useSelector((state) => state?.date);
  const { ids } = useSelector((state) => state.breakdown);
  const { currentClient } = useSelector((state) => state.agency);

  // State for managing table sorting functionality
  const [sortBy, setSortBy] = useState("spend");
  const [sortDirection, setSortDirection] = useState("desc");

  // State for tracking selected rows in the breakdown table
  const [selectedAdRows, setSelectedAdRows] = useState([]);

  // State for storing breakdown insight data for popups or detailed views
  const [breakDownInsightData, setBreakDownInsightData] = useState(null);

  // Redux dispatch function for updating global state
  const dispatch = useDispatch();

  // Navigation hook for programmatic routing
  const navigate = useNavigate();

  // React Query client for cache management
  const queryClient = useQueryClient();

  // State for managing breakdown cards with localStorage persistence
  const [breakDownCards, setBreakDownCards] = useState(
    JSON.parse(localStorage.getItem("breakDownCards")) || []
  );

  // Function to clear breakdown data and reset the view
  function handleClear() {
    dispatch(setClearBreakdown());
  }

  // Effect to persist breakdown cards to localStorage and update Redux store
  useEffect(() => {
    // Save breakdown cards to localStorage for persistence across sessions
    localStorage.setItem("breakDownCards", JSON.stringify(breakDownCards || []));

    // Update Redux store with current breakdown cards
    dispatch(updateMainCards(breakDownCards));
  }, [breakDownCards, dispatch]);

  // React Query hook for fetching breakdown table data with caching and error handling
  const { data: breakdownData, isFetching: isFetching } = useQuery({
    queryKey: ["breakdownTableData", creativesdate, ids],
    queryFn: async () => {
      // Clean up stale cached queries to prevent memory leaks and inconsistent data
      queryClient.removeQueries({
        queryKey: ["breakdownTableData"],
        exact: false,
        predicate: (query) => {
          const [key, dates, id] = query.queryKey;
          return (
            key === "breakdownTableData" &&
            (JSON.stringify(dates) !== JSON.stringify(creativesdate) || id !== ids)
          );
        },
      });

      // Make API request with current date range and creative IDs
      const response = await getBreakDownTableData({
        startdate: creativesdate[0],
        enddate: creativesdate[1],
        creativeId: ids,
      });

      return response.data;
    },
    // Cache configuration for optimal performance
    staleTime: 1000 * 60 * 15, // Data is fresh for 15 minutes
    gcTime: 1000 * 60 * 15, // Garbage collection after 15 minutes
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: false, // Don't refetch on component mount if data exists
    onError: (error) => {
      // Handle API errors gracefully with fallback error messages
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  return (
    <div>
      <div style={{ height: "100%" }}>

        <Header title={'Top Creatives'}
          showDropdown={false}
        />

        {/* Main content area with breakdown analysis */}
        <div style={{ paddingTop: "2rem" }} className="ad-breakdown-main-body">
          {/* Back navigation button to return to creatives page */}
          <button
            onClick={() => navigate("/creatives")}
            className="back-button"
          >
            <IoIosArrowBack /> Back
          </button>

          {/* Chart section displaying breakdown metrics visualization */}
          <div className="ad-breakdown-body">
            <AdMetricChart
              breakdownData={breakdownData}
              isFetching={isFetching}
            />
          </div>

          {/* Table section with loading state and breakdown data */}
          <div className="table">
            {isFetching ? (
              // Show skeleton loader while data is being fetched
              <CreativeTableLoader />
            ) : (
              // Display breakdown table with fetched data and interactive features
              <BreakdownTable
                ids={ids}
                setBreakDownInsightData={setBreakDownInsightData}
                setBreakDownCards={setBreakDownCards}
                breakdownData={breakdownData}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdBreakdown;