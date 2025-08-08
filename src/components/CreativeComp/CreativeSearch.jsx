import SearchInput from "../../pages/Creatives/SearchInput";
import { setCreativeSource } from "../../redux/reducers/creativeTableDataSlice";
import { useDispatch, useSelector } from "react-redux";
import CommonTableDropdown from "../CommonTableDropdown";
import { customizeColumnsBtnIcons } from "../../assets";

/**
 * Available source options for creative filtering
 * Represents different platforms where creatives can be sourced from
 */
let SourceOptions = [
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "Youtube" },
];

/**
 * CreativeSearch component provides filtering and search functionality for creatives
 * Includes search input, type filter, and source selection dropdowns
 * Handles platform-specific filtering logic (YouTube vs Facebook)
 */
const CreativeSearch = ({
  filterCreativeText, // Current search text value
  setFilterCreativeText, // Function to update search text
  filterType, // Current selected type filter
  setFilterType, // Function to update type filter
  handleSelectChange, // Handler for type dropdown changes
  showOptions, // Boolean for showing/hiding options
  setShowOptions, // Function to toggle options visibility
  setCreativeAdType, // Function to set creative ad type
  creativeAdType, // Current creative ad type
  setIsModalOpen,
  isModalOpen,
}) => {
  /**
   * Type filter options for creative content
   * Different types of creatives that can be filtered
   */
  let TypeOptions = [
    { value: "all", label: "All" },
    { value: "video", label: "Video" },
    { value: "share", label: "Image" },
  ];

  const dispatch = useDispatch();

  // Get current source selection from Redux store
  const { source } = useSelector((state) => state.creativeTableData);

  /**
   * Handles source dropdown selection changes
   * Dispatches Redux action to update the selected creative source
   */
  const handleDropdownChange = (e) => {
    // console.log(value,"testtest")
    dispatch(setCreativeSource(e?.target?.value));
  };

  /**
   * Platform-specific filtering logic for YouTube
   * YouTube doesn't support image/share type creatives, so filter them out
   */
  if (source === "youtube") {
    TypeOptions = TypeOptions.filter((type) => type.value !== "share");
  }

  /**
   * Reset filter type when switching to YouTube and current filter is 'share'
   * This prevents invalid filter states when YouTube doesn't support image types
   */
  if (source === "youtube" && filterType === "share") {
    setFilterType("all");
  }

  return (
    <div className="attribute-flex">
      {/* Search input component with all necessary props */}
      <SearchInput
        filterCreativeText={filterCreativeText}
        setFilterCreativeText={setFilterCreativeText}
        filterType={filterType}
        setFilterType={setFilterType}
        showOptions={showOptions}
        setShowOptions={setShowOptions}
        setCreativeAdType={setCreativeAdType}
        creativeAdType={creativeAdType}
        source={source}
      />

      {/* Type filter dropdown - filters creatives by content type */}
      <CommonTableDropdown
        label="Type"
        options={TypeOptions}
        selectedValue={filterType}
        onChange={handleSelectChange}
        className="select-box-value-trafficSource"
        style={{ border: "1px solid #D5D900", padding: "6px 8px" }}
      />

      {/* Source filter dropdown - filters creatives by platform source */}
      <CommonTableDropdown
        label="Source"
        options={SourceOptions}
        selectedValue={source}
        onChange={handleDropdownChange}
        className="select-box-value-trafficSource"
        style={{ border: "1px solid #D5D900", padding: "6px 8px" }}
      />

      {/* <button
        onClick={() => setIsModalOpen(true)}
        style={{
          backgroundColor: '#ff6b35',
          color: 'white',
          padding: '0.75rem 1.5rem',
          borderRadius: '0.5rem',
          border: 'none',
          cursor: 'pointer',
          fontSize: '1rem',
          fontWeight: '500'
        }}
      >
        Customize Columns
      </button> */}
      <button
        id="customize-columns-btn"
        className="export-button"
        onClick={() => setIsModalOpen(true)}
        style={{ display: "flex", alignItems: "center", marginLeft: "auto" }}
      >
        <img alt="icon" src={customizeColumnsBtnIcons} />
        {isModalOpen && "Customize Columns"}
      </button>
    </div>
  );
};

export default CreativeSearch;
