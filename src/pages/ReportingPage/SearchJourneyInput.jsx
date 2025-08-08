import React, { useState, useRef, useEffect } from "react";
import { MdClear } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import {
  setSalesFilterText,
  setSalesFilterType,
  setTrafficSourceSalesJourney,
} from "../../redux/reducers/trafficSourceSlice";

import "./searchJourney.css";

const SearchJourneyInput = ({ filteredData }) => {
  const dispatch = useDispatch();
  const inputRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [localSearchText, setLocalSearchText] = useState(""); // Local state for input before applying filter

  // Get filter states from Redux
  const { salesFilterText, salesFilterType } = useSelector(
    (state) => state.trafficSource
  );

  useEffect(() => {
    if (salesFilterText === "") {
      setLocalSearchText(""); // Clear local state if Redux filter is cleared
    }
  }, [filteredData]);

  const handleInputChange = (event) => {
    const { value } = event.target;
    setLocalSearchText(value); // Update local state
    setShowSuggestions(value.trim() !== "");

    // Don't update Redux state yet to avoid triggering filters
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      // Apply the filter on Enter key
      dispatch(setSalesFilterText(localSearchText));
      // Default to search across all fields if no specific type is selected
      if (!salesFilterType) {
        dispatch(setSalesFilterType("all"));
      }
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (type) => {
    // Update both the search text and filter type in Redux
    dispatch(setSalesFilterText(localSearchText));
    dispatch(setSalesFilterType(type));
    setShowSuggestions(false);
  };

  const clearSearch = () => {
    setLocalSearchText(""); // Clear local state
    dispatch(setSalesFilterText("")); // Clear Redux state
    dispatch(setSalesFilterType(null)); // Clear filter type
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  return (
    <div className="search-container">
      <input
        ref={inputRef}
        className="search-input"
        placeholder="Search by Email, Phone, Name"
        value={localSearchText} // Use local state for the input value
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setShowSuggestions(localSearchText.trim() !== "")}
        style={{
          width: "191px",
          paddingRight: "20px",
        }}
      />

      {localSearchText && localSearchText.trim() !== "" && (
        <MdClear
          size={16}
          color="#707172"
          onClick={clearSearch}
          style={{
            cursor: "pointer",
            position: "absolute",
            margin: "5px 0 0 -20px",
          }}
        />
      )}

      {showSuggestions && localSearchText && localSearchText.trim() !== "" && (
        <div className="suggestions-dropdown">
          <ul className="search-suggest-list">
            <li
              style={{
                padding: "5px 0",
                borderBottom: "0.979px solid #fff",
                color: "#fff",
                paddingLeft: "4px",
                overflowX: "hidden",
                textOverflow: "ellipsis",
              }}
              onClick={() => handleSuggestionClick("name")}
            >
              <span style={{ fontWeight: "bold", display: "flex", gap: "4px" }}>
                Name:{" "}
                <span
                  style={{
                    color: "#ff7b00",
                    fontWeight: "normal",
                    fontSize: "16px",
                  }}
                >
                  {localSearchText}
                </span>
              </span>
            </li>
            <li
              style={{
                padding: "5px 0",
                borderBottom: "0.979px solid #fff",
                color: "#fff",
                paddingLeft: "4px",
                overflowX: "hidden",
                textOverflow: "ellipsis",
              }}
              onClick={() => handleSuggestionClick("email")}
            >
              <span style={{ fontWeight: "bold", display: "flex", gap: "4px" }}>
                Email:{" "}
                <span
                  style={{
                    color: "#ff7b00",
                    fontWeight: "normal",
                    fontSize: "16px",
                  }}
                >
                  {localSearchText}
                </span>
              </span>
            </li>
            <li
              style={{
                padding: "5px 0",
                borderBottom: "0.979px solid #fff",
                color: "#fff",
                paddingLeft: "4px",
                overflowX: "hidden",
                textOverflow: "ellipsis",
              }}
              onClick={() => handleSuggestionClick("phone")}
            >
              <span style={{ fontWeight: "bold", display: "flex", gap: "4px" }}>
                Phone:{" "}
                <span
                  style={{
                    color: "#ff7b00",
                    fontWeight: "normal",
                    fontSize: "16px",
                  }}
                >
                  {localSearchText}
                </span>
              </span>
            </li>
            {/* <li
              style={{
                padding: "5px 0",
                color: "#fff",
                paddingLeft: "4px",
                overflowX: "hidden",
                textOverflow: "ellipsis",
              }}
              onClick={() => handleSuggestionClick("all")}
            >
              <span>All Fields: {localSearchText}</span>
            </li> */}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchJourneyInput;
