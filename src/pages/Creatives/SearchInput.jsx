import { searchLogo } from "../../assets";
import { MdClear } from "react-icons/md";

const SearchInput = ({
  filterCreativeText,
  setFilterCreativeText,
  showOptions,
  setShowOptions,
  setCreativeAdType,
  creativeAdType,
  source
}) => {
  // Handle input field changes and control dropdown visibility
  const handleInputChange = (e) => {
    const value = e.target.value;
    setFilterCreativeText(value);
    
    // Show dropdown options only for Facebook source when user types something
    // Other sources don't need the dropdown filtering mechanism
    setShowOptions(source === 'facebook' ? value.trim() !== "" : false);
  };

  // Clear all search filters and reset the component state
  const handleClearInput = () => {
    setFilterCreativeText(""); // Clear the search text
    setShowOptions(false); // Hide the dropdown options
    setCreativeAdType(null); // Reset the selected ad type filter
  };

  // Handle selection of filter type from dropdown options
  const handleOptionClick = (type) => {
    console.log(`${type} contains: ${filterCreativeText}`);
    
    // Set the selected ad type for filtering (Campaign Name, AdSet Name, or Ad Name)
    setCreativeAdType(type);
    
    // Hide the dropdown after selection
    setShowOptions(false);
    
    // Note: The actual filtering logic is handled in the parent component
    // This component only manages the UI state for the search input
  };

  return (
    <div className="search-button-container" style={{ position: "relative" }}>
      {/* Search icon displayed alongside the input field */}
      <img src={searchLogo} alt="search" />
      
      {/* Main search input field */}
      <input
        className="search-button"
        placeholder="Search"
        value={filterCreativeText}
        onChange={handleInputChange}
      />
      
      {/* Clear button - only shown when there's text in the input */}
      {filterCreativeText && (
        <MdClear
          onClick={handleClearInput}
          size={16}
          color="#707172"
          scale={0.8}
          style={{ cursor: "pointer" }}
        />
      )}
      
      {/* Dropdown options for Facebook source filtering */}
      {/* Shows different filter types: Campaign Name, AdSet Name, Ad Name */}
      {showOptions && (
        <div
          style={{
            position: "absolute",
            top: "30px",
            left: "-5px",
            width: "350px",
            backgroundColor: "#333",
            border: "1px solid #555",
            borderRadius: "4px",
            zIndex: 999,
            color: "white",
          }}
        >
          {/* Map through available filter options for Facebook ads */}
          {["Campaign Name", "AdSet Name", "Ad Name"].map((label) => (
            <div
              key={label}
              onClick={() => handleOptionClick(label)}
              style={{
                padding: "8px",
                borderBottom: "1px solid #444",
                cursor: "pointer",
              }}
            >
              {/* Display the filter option with highlighted search text */}
              <span style={{ fontWeight: "bold" }}>{label}</span>{" "}
              <span style={{ fontStyle: "italic" }}>contains :</span>{" "}
              <span style={{ color: "#ff7b00" }}>{filterCreativeText}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchInput;