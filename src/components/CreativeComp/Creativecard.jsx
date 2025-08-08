import { fallBackImg } from "../../assets";
import { RxVideo } from "react-icons/rx";
import { LuImage } from "react-icons/lu";
import { useSelector } from "react-redux";
import { roundupValues, truncateString } from "../../utils";
import { CreativeCardLoader } from "../loadingComponent/SkeletonLoader";

const CreativeCard = ({
  card,
  setOpentheVideo,
  setCreativeInsightData,
  creativeCards,
  isFetching,
}) => {
  // Redux state selector to get the metrics that should be displayed on the card
  // This comes from the metrics configuration in the Redux store
  const newState = useSelector((state) => state.metrix.numbers);

  // Handler function to open creative insights when a card is clicked
  const creativeInsightHandler = (id) => {
    // Find the specific card from the creativeCards array using the provided ID
    const [selectedCard] = creativeCards.filter((card) => card.id === id);

    // Open the video modal to display the creative content
    setOpentheVideo(true);

    // Pass the selected card data to the parent component for detailed view
    setCreativeInsightData(selectedCard);
  };

  // Dynamic function to retrieve and format card values based on metric type
  // This function handles the mapping between display names and actual data keys
  const getCardValue = (card, key) => {
    // Convert key to lowercase for consistent comparison
    const camelCaseKey = key?.toLowerCase();

    // Handle specific metric mappings and formatting
    if (camelCaseKey === "reported sales") {
      return Math.round(card["sales"]);
    }
    if (camelCaseKey === "revenue" || camelCaseKey === "spend") {
      return Math.round(card[camelCaseKey]);
    }
    if (camelCaseKey === "cpa" || camelCaseKey === "aov") {
      return roundupValues(card[camelCaseKey]);
    }
    if (camelCaseKey === "engage rate %") {
      return card["engage_rate"];
    }
    if (camelCaseKey === "ctr %") {
      return card["ctr"];
    }
    if (camelCaseKey === "cr %") {
      return card["cr"];
    }
    if (camelCaseKey === "hook rate %") {
      return card["hookrate"];
    }
    if (camelCaseKey === "completion rate %") {
      return card["completion_rate"];
    }
    if (camelCaseKey === "cpnv") {
      return card["cpnv"];
    } else {
      // Default case: return the direct value or fallback to orders for sales
      return card[camelCaseKey] !== undefined
        ? card[camelCaseKey]
        : camelCaseKey === "sales"
          ? card["orders"]
          : "N/A";
    }
  };

  // Error handler for image loading failures
  // Replaces broken images with a fallback image to maintain UI consistency
  const handleImageError = (event) => {
    event.target.src = fallBackImg;
  };

  return (
    <div
      className="creative-card"
      onClick={() => creativeInsightHandler(card.id)}
      style={{ width: "270px" }}
    >
      {/* Image container section with thumbnail and ad type indicator */}
      <div className="image-container">
        {isFetching ? (
          // Show skeleton loader while data is being fetched
          <CreativeCardLoader />
        ) : (
          // Display the creative thumbnail with error handling
          <img
            className="card-img"
            src={card.thumbnail}
            alt=""
            onError={handleImageError}
          />
        )}
        
        {isFetching ? (
          <CreativeCardLoader />
        ) : (
          // Display ad type icon and label (Video or Image)
          <div className="creative-card-icon">
            {card.adtype === "VIDEO" ? <RxVideo /> : <LuImage />}
            <p>{card.adtype === "VIDEO" ? "Video" : "Image"}</p>
          </div>
        )}
      </div>

      {/* Card details section with creative name and metrics */}
      {isFetching ? (
        <CreativeCardLoader />
      ) : (
        <div className="creative-card-details">
          {/* Creative name with text truncation for consistent layout */}
          <h5>{truncateString(card?.creative, 20)}</h5>
          
          {/* Dynamic metrics display based on Redux configuration */}
          {newState.length > 0 &&
            newState.map((item) => {
              // Get the formatted value for the current metric
              const cardValue = getCardValue(card, item);
              
              // Format the metric label, adding % symbol for rate-based metrics
              let formattedItem =
                item &&
                ["engage_rate", "hookrate", "completion_rate"].includes(
                  item.toLowerCase()
                )
                  ? `${item} %`
                  : item;

              return (
                <p key={item}>
                  {formattedItem} <span>{cardValue}</span>
                </p>
              );
            })}
        </div>
      )}
    </div>
  );
};

export default CreativeCard;