import { useEffect, useState } from "react";
import "./styles.css";
import Metrix from "../../components/CreativeComp/Metrix";
import { setCreativesDate } from "../../redux/reducers/dateSlice";
import { useDispatch, useSelector } from "react-redux";
import Video from "../../components/Video/Video";
import CreativeCard from "../../components/CreativeComp/Creativecard";
import CreativeTable from "../../components/CreativeComp/CreativeTable";
import CreativePopup from "../../components/CreativeComp/CreativePopup";
import { CreativeTableLoader } from "../../components/loadingComponent/SkeletonLoader";
import { ErrorPage2, ErrorPage1 } from "../../components/errorPages/ErrorPage";
import { getCreativeTableData } from "../../services/api/creativeTableApis";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import FeatureAccessHoc from "../../components/FeatureAccess/FeatureAccessHoc";
import Header from "../../components/CommonPageHeader/Header";
import useRefreshCount from "../../hooks/useRefreshCount";

function Creative() {
  // State for controlling video modal visibility
  const [opentheVideo, setOpentheVideo] = useState(false);

  // State for controlling dropdown options visibility in creative filtering
  const [showOptions, setShowOptions] = useState(false);

  // State for storing the filter text input for creative search
  const [filterCreativeText, setFilterCreativeText] = useState("");

  // State for storing the selected creative ad type filter (Campaign Name, AdSet Name, Ad Name)
  const [creativeAdType, setCreativeAdType] = useState(null);

  // Redux dispatch function for updating global state
  const dispatch = useDispatch();

  // Redux state selectors for accessing global state
  const { creativesdate } = useSelector((state) => state?.date);
  const { creativesClick, source } = useSelector(
    (state) => state?.creativeTableData
  );

  // React Query client for cache management
  const queryClient = useQueryClient();

  // Function to generate dynamic query keys based on current state and filters
  const getQueryKey = () => {
    const baseKey = [
      "creativeTableData",
      source,
      creativesdate[0],
      creativesdate[1],
    ];

    // For Facebook source, include filter parameters only when an option is selected and dropdown is closed
    // This prevents unnecessary API calls while user is still typing
    if (
      source === "facebook" &&
      filterCreativeText !== "" &&
      creativeAdType !== null &&
      showOptions === false
    ) {
      baseKey.push(creativeAdType, filterCreativeText);
    }

    return baseKey;
  };

  // React Query hook for fetching creative table data with caching and error handling
  const { data: tableData, isFetching: isFetching } = useQuery({
    queryKey: getQueryKey(),
    queryFn: async () => {
      // Clean up old cached queries to prevent memory leaks and stale data
      queryClient.removeQueries({
        queryKey: ["creativeTableData"],
        exact: false,
        predicate: (query) => {
          const currentKey = getQueryKey();
          return !query.queryKey.every(
            (key, index) => key === currentKey[index]
          );
        },
      });

      // Prepare base API parameters for the request
      const apiParams = {
        startdate: creativesdate[0],
        enddate: creativesdate[1],
        source: source,
      };

      // Add filtering parameters for Facebook source when filters are applied
      if (
        source === "facebook" &&
        filterCreativeText !== "" &&
        creativeAdType !== null
      ) {
        if (creativeAdType === "Campaign Name") {
          apiParams.campaign = filterCreativeText;
          apiParams.adset = "Null";
          apiParams.ad = "Null";
        } else if (creativeAdType === "AdSet Name") {
          apiParams.campaign = "Null";
          apiParams.adset = filterCreativeText;
          apiParams.ad = "Null";
        } else if (creativeAdType === "Ad Name") {
          apiParams.campaign = "Null";
          apiParams.adset = "Null";
          apiParams.ad = filterCreativeText;
        }
      }

      // Make API request and return the data
      const response = await getCreativeTableData(apiParams);
      return response.data;
    },
    // Cache configuration to improve performance
    staleTime: 1000 * 60 * 15, // Data is fresh for 15 minutes
    gcTime: 1000 * 60 * 15, // Garbage collection after 15 minutes
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: false, // Don't refetch on component mount if data exists
    onError: (error) => {
      // Handle API errors gracefully
      return error.response?.data?.message || error.message || "Failed";
    },
  });

  // State for managing creative cards with localStorage persistence
  const [creativeCards, setCreativeCards] = useState(
    JSON.parse(localStorage.getItem("creativeCards")) || []
  );

  // Effect to persist creative cards to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("creativeCards", JSON.stringify(creativeCards || []));
  }, [creativeCards]);

  // State for controlling metric button display (currently not used in render)
  const [dummyMetricbutton, setDummyMetricButton] = useState(false);

  // State for managing selected date range in date picker
  const [selectedDates, setSelectedDates] = useState([]);

  // State for controlling date picker popup visibility
  const [isPopupOpen, setPopupOpen] = useState(false);

  // State for storing creative insight data displayed in popup
  const [creativeInsightData, setCreativeInsightData] = useState(null);

  // Utility function to format date objects to readable string format
  const formatDate = (date) => {
    return date ? date.toDateString().slice(4) : "";
  };

  // Function to set date range to current day
  const setCurrentDayRange = () => {
    const today = new Date();
    const selected = [formatDate(today), formatDate(today)];
    setSelectedDates(selected);
  };

  // Functions for managing date picker popup
  const openPopup = () => {
    setPopupOpen(true);
  };

  const closePopup = () => {
    setPopupOpen(false);
  };

  // Function to update selected dates and close popup
  const updateSelectedDates = (dates) => {
    setSelectedDates(dates);
    closePopup();
  };

  // Function to clear selected dates
  const cancelSelectedDates = () => {
    setSelectedDates([]);
  };

  // Effect to initialize date range to current day on component mount
  useEffect(() => {
    setCurrentDayRange();
  }, []);

  // Function to handle ad metric button click (currently just sets dummy state)
  const handleAdMetric = () => {
    setDummyMetricButton(true);
  };

  // Effect to reset dummy metric button state
  useEffect(() => {
    setDummyMetricButton(false);
  }, []);

  const { refreshCount } = useRefreshCount()

  return (
    <div className="creative-container">

      {/* Header */}
      <Header title={"Creative Analysis"} />

      <div className="creative-popup-container">
        {creativesClick && creativeInsightData && (
          <CreativePopup creativeInsightData={creativeInsightData} />
        )}
      </div>

      {/* Main body content */}
      <div className="creative-body">
        {!dummyMetricbutton && (
          <>
            {/* Metrics section with date picker functionality */}
            <div className="metrix-box">
              <Metrix
                openPopup={openPopup}
                closePopup={closePopup}
                creativesdate={creativesdate}
                selectedDates={selectedDates}
                isPopupOpen={isPopupOpen}
                updateSelectedDates={updateSelectedDates}
                cancelSelectedDates={cancelSelectedDates}
                setCreativesDate={setCreativesDate}
              />
            </div>

            {/* Error page display based on refresh count thresholds */}
            {refreshCount >= 90 && refreshCount < 100 && (
              <div
                className="error-in-page"
                style={{
                  top: "0",
                  zIndex: "97",
                  marginTop: "20px",
                  marginBottom: "20px",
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
                  marginTop: "20px",
                  marginBottom: "20px",
                  marginLeft: "-10px",
                }}
              >
                <ErrorPage2 />
              </div>
            )}

            {/* Creative cards grid section */}
            <div className="creative-grid-container">
              <div className="creatives-grid">
                {refreshCount < 100 &&
                  creativeCards &&
                  creativeCards.length > 0 &&
                  creativeCards.map((card) => (
                    <CreativeCard
                      key={card.id}
                      card={card}
                      opentheVideo={opentheVideo}
                      setOpentheVideo={setOpentheVideo}
                      setCreativeInsightData={setCreativeInsightData}
                      creativeCards={creativeCards}
                      isFetching={isFetching}
                    />
                  ))}
              </div>
            </div>
          </>
        )}

        {/* Creative table section with loading state and filtering */}
        {refreshCount < 100 && (
          <div className="table">
            {isFetching ? (
              <CreativeTableLoader />
            ) : (
              <CreativeTable
                setCreativeInsightData={setCreativeInsightData}
                setCreativeCards={setCreativeCards}
                creativeCards={creativeCards}
                tableData={tableData}
                isFetching={isFetching}
                source={source}
                setFilterCreativeText={setFilterCreativeText}
                filterCreativeText={filterCreativeText}
                setShowOptions={setShowOptions}
                showOptions={showOptions}
                setCreativeAdType={setCreativeAdType}
                creativeAdType={creativeAdType}
              />
            )}
          </div>
        )}
      </div>

      {/* Video modal component for displaying creative videos */}
      <Video
        opentheVideo={opentheVideo}
        setOpentheVideo={setOpentheVideo}
        creativeInsightData={creativeInsightData}
      />
    </div>
  );
}

// Wrap component with feature access HOC to check if user has access to creatives feature
const CheckFeatureAccess = FeatureAccessHoc(Creative, "CREATIVES");

export default CheckFeatureAccess;
