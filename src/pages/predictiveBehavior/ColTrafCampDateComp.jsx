import React, { useEffect, useRef, useState } from "react";
import "./styles.css";
import Select from "react-select";

import { useSelector, useDispatch } from "react-redux";
import { DatePicker } from "../../components";
import { setBehaviourDate } from "../../redux/reducers/dateSlice";
import {
  setSelectedCampaign,
  setTrafficPredictive,
} from "../../redux/reducers/predictiveBehaviorSlice";

import { fetchGoogleAdAccounts } from "../../redux/reducers/googleAdAccountsSlice";
import CommonTableDropdown from "../../components/CommonTableDropdown";
import { local } from "d3-selection";

const ColTrafCampDateComp = ({
  // trafficSource,
  // handleTrafficChange,
  setSelectedId,
  setTimeInterval,
  timeInterval,
  isPredictive,
  selectedId,
}) => {
  const inputRef = useRef(null);

  const { behaviourdate } = useSelector((state) => state.date);
  console.log(behaviourdate);
  const { campaign } = useSelector((state) => state.predictiveData);
  const { trafficSource: trafficSourceOnStore } = useSelector(
    (state) => state.predictiveData
  );

  const newData = campaign?.data;

  const dispatch = useDispatch();

  const [selectedDates, setSelectedDates] = useState([]);
  const [isPopupOpen, setPopupOpen] = useState(false);
  const [trafficSource, setTrafficSource] = useState(() => {
    const savedTrafficSource =
      localStorage.getItem("trafficSource") || trafficSourceOnStore;
    return savedTrafficSource ? savedTrafficSource : "All";
  });

  const [searchTerm, setSearchTerm] = useState(""); // Track the search input
  console.log("searchTerm", searchTerm);
  const [filteredData, setFilteredData] = useState(newData || []); // Filtered campaign list based on search
  const [isInputFocused, setInputFocused] = useState(false); // Track if input is focused

  const openPopup = () => setPopupOpen(true);
  const closePopup = () => setPopupOpen(false);

  useEffect(() => {
    setTrafficSource(trafficSourceOnStore);
  }, [trafficSourceOnStore]);

  const handleTrafficSourceChange = (event) => {
    let selectedTrafficSource = event.target.value;
    setTrafficSource(selectedTrafficSource); // Update local state
    if (selectedTrafficSource === "all") {
      setSelectedId("all");
      dispatch(setSelectedCampaign("all"));
    }
    dispatch(setTrafficPredictive(event.target.value));
    localStorage.setItem("trafficSource", selectedTrafficSource); // Persist in localStorage
  };

  const handleTimeInterval = (event) => {
    const selectedInterval = event.target.value;
    setTimeInterval(selectedInterval); // Update local state
    localStorage.setItem("timeInterval", selectedInterval); // Persist in localStorage
  };

  const customStyles = {
    control: (base) => ({
      ...base,
      backgroundColor: "transparent",
      color: "#fff",
      border: "1px solid #d5d900",
      width: "350px",
      height: "15px",
       borderRadius: "4px",
      boxShadow: "none",
      "&:hover": {
        border: "1px solid #d5d900",
      },
    }),
    input: (base) => ({
      ...base,
      color: "white",
      width: "10px",
    }),
    singleValue: (base) => ({
      ...base,
      color: "white",
    }),
    placeholder: (base) => ({
      ...base,
      color: "white", // Set the placeholder text color to white
    }),
    menu: (base) => ({
      ...base,
      width: "500px",
      marginLeft: "-150px",
    }),
    option: (base, { isFocused }) => ({
      ...base,
      backgroundColor: isFocused ? "#4d4e51" : "transparent",
      color: isFocused ? "#fff" : "#424448",
      width: "500px",
      height: "35px", // Reduce height of each option in the dropdown
      padding: "8px", // Adjust padding to make the options smaller
      cursor: "pointer",
    }),
    dropdownIndicator: (base, state) => ({
      ...base,
      display: trafficSource === "all" ? "none" : "block", // Hide dropdown indicator when 'all' is selected
    }),
    indicatorSeparator: (base) => ({
      ...base,
      display: trafficSource === "all" ? "none" : "block", // Hide separator when 'all' is selected
    }),
  };

  const updateSelectedDates = (dates) => {
    setSelectedDates(dates);
    dispatch(setBehaviourDate(dates));
    closePopup();
  };

  const cancelSelectedDates = () => {
    setSelectedDates([]);
  };

  const handleSelectedId = (id) => {
    setSelectedId(id);
  };

  const handleSearchChange = (e) => {
    console.log(e);
    const searchValue = e;
    setSearchTerm(searchValue);
    localStorage.setItem("Search", e);

    // Filter the campaign list based on the search input
    if (searchValue) {
      const filtered = newData.filter((campaign) =>
        campaign.campaign_name.toLowerCase().includes(searchValue.toLowerCase())
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(newData); // Reset to the full list if no search query
    }
  };

  const handleSelectChange = (selectedOption) => {
    if (selectedOption === null) {
      setSelectedId("all");
      dispatch(setSelectedCampaign("all"));
      setSearchTerm(""); // Clear search term if the value is null (i.e., the cross is clicked)
      setFilteredData(newData); // Reset the filtered data
    } else {
      setSearchTerm(selectedOption.label); // Set the search term when an option is selected
      setSelectedId(selectedOption.value); // Set the selected ID (optional)
      dispatch(setSelectedCampaign(selectedOption.value));
    }
  };

  const handleFocusInput = () => {
    setSearchTerm(""); // Clear the search term as soon as the input is focused
    setFilteredData(newData); // Reset the filtered data to show the full list of campaigns

    // If there is any text, move the cursor to the end of the input field
    if (inputRef.current && inputRef.current.inputElement) {
      const inputElement = inputRef.current.inputElement;
      const length = inputElement.value.length;
      inputElement.setSelectionRange(length, length); // Move the cursor to the end
    }
  };

  const handleBlurInput = () => {
    // Hide the dropdown when the input loses focus
    setInputFocused(false);
  };

  const getOptions = () => {
    return filteredData && Array.isArray(filteredData)
      ? [
          { value: "all", label: "All" },
          ...filteredData.map((campaign) => ({
            value: campaign.campaignid, // Use campaignid as value
            label: campaign.campaign_name, // Display campaign_name as label
          })),
        ]
      : [{ value: "all", label: "All" }];
  };

  const { googleAdAccounts } = useSelector((state) => state.googleAdAccounts);
  const [googleTraffic, setGoogleTraffic] = useState(false);

  useEffect(() => {
    dispatch(fetchGoogleAdAccounts());
  }, [dispatch]);

  useEffect(() => {
    if (googleAdAccounts) {
      if (googleAdAccounts.accounts.length > 0) {
        setGoogleTraffic(true);
      } else {
        setGoogleTraffic(false);
      }
    } else {
      setGoogleTraffic(false);
    }
  }, [googleAdAccounts]);

  // Define your options data
  const timeIntervalOptions = [
    { value: "monthly", label: "Monthly" },
    { value: "weekly", label: "Weekly" },
  ];

  const getTrafficSourceOptions = (googleTraffic) => [
    { value: "all", label: "All" },
    { value: "Facebook", label: "Facebook" },
    ...(googleTraffic ? [{ value: "Google", label: "Google" }] : []),
  ];

  return (
    <div className="component">
      <div style={{ marginLeft: "20px" }}>
        <DatePicker
          isPredictive={isPredictive}
          openPopup={openPopup}
          date={behaviourdate}
          selectedDates={selectedDates}
          isPopupOpen={isPopupOpen}
          closePopup={closePopup}
          updateSelectedDates={updateSelectedDates}
          cancelSelectedDates={cancelSelectedDates}
          setDate={setBehaviourDate}
        />
      </div>

      <CommonTableDropdown
        label="Column Interval"
        options={timeIntervalOptions}
        selectedValue={timeInterval}
        onChange={handleTimeInterval}
        className="select-box-value-trafficSource"
        style={{ border: "1px solid #D5D900", padding: "6px 8px" }}
      />

      <CommonTableDropdown
        label="Traffic Source"
        options={getTrafficSourceOptions(googleTraffic)}
        selectedValue={trafficSource}
        onChange={handleTrafficSourceChange}
        className="select-box-value-trafficSource"
        style={{ border: "1px solid #D5D900", padding: "6px 8px" }}
      />

      <div className="last">
        <label className="label-name">Campaign</label>
        <Select
          ref={inputRef}
          value={
            trafficSource === "all" || selectedId === "all"
              ? { value: "all", label: "All" } // Set the value to "All" when trafficSource is "all"
              : filteredData?.find(
                  (campaign) => campaign.campaignid === searchTerm
                )
          } // Match the selected campaign by ID
          onChange={handleSelectChange} // Handle campaign selection
          options={getOptions()}
          placeholder="Search campaigns..."
          onInputChange={handleSearchChange} // Handle input changes for search
          onFocus={handleFocusInput} // Handle focus to show all campaigns
          onBlur={handleBlurInput} // Handle blur to hide dropdown
          isDisabled={trafficSource === "all"} // Disable the select when trafficSource is 'all'
          styles={customStyles}
          isClearable={selectedId === "all" ? false : true} // This will add the clear (cross) button
        />
      </div>
    </div>
  );
};

export default ColTrafCampDateComp;
