import { useDispatch, useSelector } from "react-redux";
import { setCreativeState } from "../../redux/reducers/creativeTableDataSlice";
import CreativeChart from "../charts/CreativeChart";
import { FaMeta } from "react-icons/fa6";
import { fallBackImg } from "../../assets";
import { roundupValues } from "../../utils";
import { IoInformationCircleOutline } from "react-icons/io5";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

/**
 * CreativePopup component displays detailed insights for a creative advertisement
 * Shows performance metrics, video analysis, and preview of the creative content
 */
function CreativePopup({ creativeInsightData }) {
  const dispatch = useDispatch();
  
  // Get creative state and source information from Redux store
  const { creativesClick, source } = useSelector(
    (state) => state.creativeTableData
  );

  /**
   * Handles closing the popup by dispatching a Redux action
   * Sets the creative state to false to hide the popup
   */
  const handleClick = () => {
    dispatch(setCreativeState(false));
  };

  /**
   * Formats a date string into a readable format
   * Converts date to format like "Aug 20 2024"
   */
  function formatInsightDate(dateString) {
    const date = new Date(dateString);
    const options = {
      year: "numeric", // Full year format
      month: "short",  // Abbreviated month name
      day: "numeric",  // Day of the month
    };
    const formattedDate = date?.toLocaleDateString("en-US", options);
    return formattedDate.replace(",", ""); // Remove comma from formatted date
  }

  /**
   * Capitalizes the first letter of a string and converts the rest to lowercase
   */
  const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Extract performance data from creative insights for chart display
  let { engagement, p25, p50, p100, status } =
    creativesClick && creativeInsightData;
  let creativeChartData = { engagement, p25, p50, p100 };

  /**
   * Component that renders performance metrics in an organized format
   * Displays various metrics like impressions, clicks, revenue, etc.
   */
  const PerformanceMetricsItems = ({ data }) => {
    // Define the order of metrics to display
    let orderedKeys = [
      "creative",
      "creation_at",
      "impression",
      "click",
      "engagement",
      "revenue",
      "spend",
      "orders",
      "roas",
      "cpa",
      "cpm",
      "cpc",
      "ctr",
      "cr",
      "aov",
      "vv3s",
      "sec30",
      "thruplay",
      "engage_rate",
      "hookrate",
      "holdrate",
      "completion_rate",
    ];
    
    // Add YouTube-specific metrics if source is YouTube
    if (source === "youtube") {
      orderedKeys = [...orderedKeys, "p25", "p50", "p75", "p100"];
    }

    // Metrics that should be displayed in uppercase
    let upperCaseKeys = ["roas", "cpa", "cpm", "cpc", "ctr", "cr", "aov"];
    
    // Custom display names for specific metrics
    const changedName = {
      vv3s: "video view 3s",
      creation_at: "Creation at",
      engage_rate: "Engage rate %",
      completion_rate: "Completion rate %",
      hookrate: "Hook rate %",
      holdrate: "Hold rate %",
      p25: "Video watched 25%",
      p50: "Video watched 50%",
      p75: "Video watched 75%",
      p100: "Video watched 100%",
      cpa: "CPA",
    };

    /**
     * Determines the display name for a metric key
     * Uses custom names if available, otherwise capitalizes or uppercases
     */
    let keyType = (key) => {
      if (Object.keys(changedName).includes(key)) {
        return changedName[key];
      }
      return upperCaseKeys.includes(key) ? key.toUpperCase() : capitalize(key);
    };
    
    /**
     * Formats metric values based on their type
     * Applies specific formatting for dates, currency, and other value types
     */
    let valueType = (key, value) => {
      if (key === "creation_at") return formatInsightDate(value);
      if (key === "revenue" || key === "spend") {
        return Math.round(value); // Round financial values
      }
      if (key === "cpa" || key === "aov") {
        return roundupValues(value); // Use utility function for specific rounding
      }
      return value;
    };

    // Render performance metrics with tooltips for certain metrics
    return (
      <div className="spend">
        {orderedKeys.map(
          (key) =>
            data[key] !== undefined && (
              <div key={key} className="performance-metrics-data-item">
                <p>
                  {keyType(key)}
                  {/* Add information tooltips for specific metrics */}
                  {key === "engage_rate" && (
                    <span id="Engage-rate-info">
                      <IoInformationCircleOutline size={15} />
                    </span>
                  )}
                  {key === "hookrate" && (
                    <>
                      <span id="hook-rate-info" style={{ marginLeft: "5px" }}>
                        <IoInformationCircleOutline size={15} />
                      </span>
                      <Tooltip
                        anchorSelect="#hook-rate-info"
                        content="Hook Rate = vv3s / Impression"
                        place="top"
                      />
                    </>
                  )}
                  {key === "completion_rate" && (
                    <>
                      <span
                        id="complete-rate-info"
                        style={{ marginLeft: "5px" }}
                      >
                        <IoInformationCircleOutline size={15} />
                      </span>
                      <Tooltip
                        anchorSelect="#complete-rate-info"
                        content="Completion Rate = Complete video / vv3s"
                        place="top"
                      />
                    </>
                  )}
                  {key === "holdrate" && (
                    <>
                      <span id="holdrate-info" style={{ marginLeft: "5px" }}>
                        <IoInformationCircleOutline size={15} />
                      </span>
                      <Tooltip
                        anchorSelect="#holdrate-info"
                        content="Hold Rate = Thruplay / vv3s"
                        place="top"
                      />
                    </>
                  )}
                </p>
                <p className="metric-value">{valueType(key, data[key])}</p>
                {/* Tooltip for engage rate placed outside the conditional rendering */}
                <Tooltip
                  anchorSelect="#Engage-rate-info"
                  content="Engage Rate = Engagement / Impression"
                  place="top"
                />
              </div>
            )
        )}
      </div>
    );
  };

  // Initialize variables for media display
  let iframeSrc = "";
  let imageSrc = "";

  /**
   * Converts a YouTube URL to an embeddable iframe URL
   * Extracts video ID from various YouTube URL formats
   */
  function youtubeToIframeUrl(ytUrl) {
    const regex =
      /(?:https?:\/\/(?:www\.)?youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S+[\?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = ytUrl.match(regex);

    if (match && match[1]) {
      const videoId = match[1];
      return `https://www.youtube.com/embed/${videoId}`;
    } else {
      return "Invalid YouTube URL";
    }
  }

  /**
   * Extracts the src attribute from an HTML string containing an iframe
   * Used to get the embed URL from HTML content
   */
  function getIframeSrc(htmlString) {
    let srcMatch = htmlString.match(/src="([^"]+)"/);
    return srcMatch ? srcMatch[1] : "";
  }

  // Determine the appropriate media source for display
  if (creativeInsightData && creativeInsightData.preview) {
    if (creativeInsightData?.adtype === "VIDEO") {
      const preview = creativeInsightData.preview;
      iframeSrc = getIframeSrc(preview);

      // If no iframe source found, use thumbnail image
      if (iframeSrc === "") {
        imageSrc = creativeInsightData?.thumbnail;
        // For YouTube videos, convert URL to iframe format
        if (source === "youtube") {
          iframeSrc = youtubeToIframeUrl(creativeInsightData?.preview);
        }
      }
    } else {
      // For non-video ads, use thumbnail image
      imageSrc = creativeInsightData?.thumbnail;
    }
  } else {
    console.log(
      "creativeInsightData is null or does not have a preview property."
    );
  }

  /**
   * Handles image loading errors by setting a fallback image
   * Prevents broken image display when original image fails to load
   */
  const handleImageError = (event) => {
    event.target.src = fallBackImg;
  };
  
  /**
   * Opens Facebook feed URL in a new tab when feed button is clicked
   * Only works if Facebook feed URL is available in the creative data
   */
  const feedButtonClick = () => {
    if (creativeInsightData?.facebookfeed) {
      window.open(creativeInsightData?.facebookfeed, "_blank");
    }
  };

  return (
    <>
      {/* Overlay to dim background content */}
      <div className="overlay"></div>
      
      {/* Main popup container with zoom styling */}
      <div
        className="creative-popup"
        style={{
          zoom: 1.258, // Zoom factor for popup display
        }}
      >
        {/* Popup header with title and close button */}
        <div className="creative-popup-heading">
          <p>Creative insights</p>
          <div className="popup-date-container">
            <button className="cross-btn" onClick={handleClick}>
              <img src="/cross.png"></img>
            </button>
          </div>
        </div>

        {/* Main content area with video/image and metrics */}
        <div className="creative-popup-boxes">
          {/* Left box: Video/Image preview */}
          <div className="video-box">
            {/* Conditionally render iframe for videos or image for static ads */}
            {creativeInsightData?.adtype === "VIDEO" && iframeSrc !== "" ? (
              <iframe
                src={iframeSrc}
                id="youtube-video"
                className="video-player"
                width="250"
                height="370"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <img
                src={imageSrc}
                id="youtube-video"
                className="video-player"
                width="250"
                height="370"
                onError={handleImageError}
              />
            )}
            
            {/* Facebook feed button - only shown for Facebook source */}
            {source === "facebook" && (
              <button className="feed-btn" onClick={feedButtonClick}>
                <FaMeta />
                <p>Feed</p>
              </button>
            )}
          </div>
          
          {/* Right box: Creative details and metrics */}
          <div className="chart-box">
            {/* Creative details section */}
            <div className="chart-box-details">
              <span className="details">Details</span>
              
              {/* Creative ID display */}
              <div className="chart-box-id">
                <span>ID</span>
                <span>{creativeInsightData?.creativeid.split(",").at(0)}</span>
              </div>
              
              {/* Status display - only for Facebook source */}
              {source === "facebook" && (
                <div className="chart-box-status">
                  <span>Status</span>
                  <span className="status-span">
                    {/* Status indicator dot - red for inactive, green for active */}
                    <div
                      style={{
                        backgroundColor: status !== "ACTIVE" ? "red" : null,
                      }}
                      className="green-ball"
                    ></div>
                    {status === null ? "INACTIVE" : status},{" "}
                    {formatInsightDate(creativeInsightData?.creation_at)}
                  </span>
                </div>
              )}
            </div>
            
            {/* Video analysis chart - only shown for video ads */}
            {creativeInsightData?.adtype === "VIDEO" && (
              <div className="video-analysis">
                <div className="details">
                  Video analysis
                  <CreativeChart graphData={creativeChartData} />
                </div>
              </div>
            )}
            
            {/* Performance metrics section */}
            <div className="performance">
              <p className="details perform">Performance metrics</p>
              <div className="perform-container">
                <PerformanceMetricsItems data={creativeInsightData} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CreativePopup;