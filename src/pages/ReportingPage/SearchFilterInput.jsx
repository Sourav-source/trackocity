import React, { useEffect, useRef, useState } from "react";
import { searchLogo } from "../../assets";
import { useDispatch, useSelector } from "react-redux";
import useFilterData from "../../hooks/useFilterData";

const SearchFilterInput = ({
  filterText,
  setFilterText,
  setFilteredData,
  tableData,
  setSelectedAdList,
  tableCompareData,
  tableDataFetching,
  isFetchingTablee,
}) => {
  const inputRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const dispatch = useDispatch();
  const { selectedAdList } = useSelector((state) => state.table);
  const [adlevel, setAdLevel] = useState("");

  // Get the filter data hook
  const { filterData } = useFilterData(tableData);

  const debouncedHandleFilterTextChange = (value) => {
    dispatch(setFilterText(value.trim()));
  };

  const handleInputChange = (event) => {
    const { value } = event.target;
    debouncedHandleFilterTextChange(value);
    setShowSuggestions(true);

    // Don't apply filter here - we'll only apply after user selects a filter type
  };

  useEffect(() => {
    inputRef.current && inputRef.current.focus();
  }, [filterText]);

  // Effect to reapply existing filter when data changes (e.g., date changes)
  useEffect(() => {
    // Skip if data is loading or not available
    if (tableDataFetching || isFetchingTablee || !tableData) return;

    // Only apply filter if we have both filter text AND a selected filter type
    if (filterText?.trim() !== "" && selectedAdList) {
      // Apply the filter
      const filteredData = filterData(selectedAdList, filterText.trim());
      setFilteredData([filteredData, tableCompareData]);
    } else if (tableData) {
      // Just set the original data if we have no filter or if filter was cleared
      setFilteredData([tableData, tableCompareData]);
    }
  }, [tableData, tableCompareData, tableDataFetching, isFetchingTablee]);

  // Handler for clicking on a suggestion
  const handleSuggestionClick = (filterType) => {
    if (filterText?.trim() !== "") {
      dispatch(setSelectedAdList(filterType));

      // Directly apply filter here when user selects a filter type
      const filteredData = filterData(filterType, filterText.trim());
      setFilteredData([filteredData, tableCompareData]);
    }
    setShowSuggestions(false);
    inputRef.current.blur();
  };

  const clearSearch = () => {
    dispatch(setFilterText(""));
    dispatch(setSelectedAdList(""));
    setFilteredData([tableData, tableCompareData]);
    setShowSuggestions(false);
    inputRef.current.focus();
  };

console.log(adlevel, "adlevel");

  return (
    <>
      <div
        className="search-button-container"
        style={{
          width: "250px",
          overflowX: "scroll",
          scrollbarWidth: "none",
        }}
      >
        <img src={searchLogo} alt="search" />
        <input
          ref={inputRef}
          className="search-button"
          placeholder="Search"
          value={filterText}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          style={{
            padding: "0 0 2px 0",
          }}
        />
        {filterText?.trim() !== "" && (
          <p
            style={{
              color: "#707172",
              cursor: "pointer",
              fontSize: "12px",
              padding: "0 2px",
              margin: "0 0 0 -2px",
              fontWeight: "bold",
            }}
            onClick={clearSearch}
          >
            X
          </p>
        )}
      </div>
      {showSuggestions && filterText?.trim() !== "" && (
        <div
          // className="search-suggest-container"
          onMouseDown={(e) => e.preventDefault()}
           style={{
            position: "absolute",
            top: "48px",
            // left: "-5px",
            width: "380px",
            backgroundColor: "#333",
            border: "1px solid #555",
            borderRadius: "4px",
            zIndex: 999,
            color: "white",
          }}
        >
          <ul 
          // className="search-suggest-list"
          style={{
            display: "flex",
            flexDirection: "column",
          }}
          >
            <li
             style={{
                padding: "5px 0",
                borderBottom: "1px solid #444",
                cursor: "pointer",
              }}
              onMouseUp={() => handleSuggestionClick("campaign")}
            >
              <span className="search-suggest-item">
                <p style={{ fontWeight: "bold" }}>Campaign Name</p> <h5 style={{ fontStyle: "italic",fontWeight: "normal",fontSize:"16px" }}>contains :</h5>
                <div className="search-input-filter-text-container" style={{ color: "#ff7b00" }}>
                  {filterText?.trim()}
                </div>
              </span>
            </li>
            <li
              style={{
                padding: "5px 0",
                borderBottom: "1px solid #444",
                cursor: "pointer",
              }}
              onMouseUp={() => handleSuggestionClick("ad_set")}
            >
              <span className="search-suggest-item">
                <p style={{ fontWeight: "bold" }}>AdSet Name </p> <h5 style={{ fontStyle: "italic",fontWeight: "normal",fontSize:"16px" }}>contains :</h5>{" "}
                <div className="search-input-filter-text-container" style={{ color: "#ff7b00" }}>
                  {filterText?.trim()}
                </div>
              </span>
            </li>
            <li
             style={{
                padding: "5px 0",
                borderBottom: "1px solid #444",
                cursor: "pointer",
              }}
              onMouseUp={() => handleSuggestionClick("ad")}
            >
              <span className="search-suggest-item">
                <p style={{ fontWeight: "bold" }}>Ad Name </p> <h5 style={{ fontStyle: "italic",fontWeight: "normal",fontSize:"16px" }}>contains :</h5>{" "}
                <div className="search-input-filter-text-container" style={{ color: "#ff7b00" }}>
                  {filterText?.trim()}
                </div>
              </span>
            </li>
          </ul>
        </div>
        // <div
        //   style={{
        //     position: "absolute",
        //     top: "48px",
        //     // left: "-5px",
        //     width: "350px",
        //     backgroundColor: "#333",
        //     border: "1px solid #555",
        //     borderRadius: "4px",
        //     zIndex: 999,
        //     color: "white",
        //   }}
        // >
        //   {["Campaign Name", "AdSet Name", "Ad Name"].map((label) => (
        //     <div
        //       key={label}
        //       onClick={() =>
        //         handleSuggestionClick(
        //           adlevel === "Campaign Name"
        //             ? "campaign"
        //             : adlevel === "AdSet Name"
        //             ? "ad_set"
        //             : "ad"
        //         )
        //       }
        //       style={{
        //         padding: "8px",
        //         borderBottom: "1px solid #444",
        //         cursor: "pointer",
        //       }}
        //       onMouseEnter={()=>setAdLevel(label)}
        //     >
        //       <span style={{ fontWeight: "bold" }} onMouseEnter={()=>setAdLevel(label)}>{label}</span>{" "}
        //       <span style={{ fontStyle: "italic" }} onMouseEnter={()=>setAdLevel(label)}>contains :</span>{" "}
        //       <span style={{ color: "#ff7b00" }} onMouseEnter={()=>setAdLevel(label)}>{filterText?.trim()}</span>
        //     </div>
        //   ))}
        // </div>
      )}
    </>
  );
};

export default SearchFilterInput;
