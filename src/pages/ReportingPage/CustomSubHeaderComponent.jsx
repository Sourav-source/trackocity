import React, { useEffect, useRef, useState } from "react";
import SearchFilterInput from "./SearchFilterInput";
import { useSelector } from "react-redux";
import { FirstAttributeLogo, LastAttributeLogo } from "../../assets";
import { FaChevronDown } from "react-icons/fa";
import CommonTableDropdown from "../../components/CommonTableDropdown";

const CustomSubHeaderComponent = ({
  filterText,
  setFilterText,
  setFilteredData,
  trafficSource,
  handleTrafficChange,
  attribute,
  handleSelectChange,
  tableDataa,
  tableDataFetching,
  setSelectedAdList,
  tableDataComparee,
}) => {
  const { allTrafficeSource } = useSelector((state) => state.trafficSource);

  const attributeOptions = [
    { value: "first", label: "First" },
    { value: "last", label: "Last" }, 
  ];

  const handleSelect = (value) => {
    handleSelectChange(value);
  };

  // Define the base traffic sources
  const baseTrafficSources = [
    { value: "Facebook", label: "Facebook" },
    { value: "Google", label: "Google" },
    // { value: "LinkedIn", label: "LinkedIn" },
  ];

  // Function to generate all traffic source options (avoiding duplicates)
  const getTrafficSourceOptions = (allTrafficeSource) => {
    // Create options from dynamic sources
    console.log("allTrafficeSource is ", allTrafficeSource);
    const dynamicSources =
      allTrafficeSource?.map((source) => ({
        value: source,
        label: source,
      })) || [];

    // Filter out duplicates by checking if the value already exists in base sources
    const baseValues = baseTrafficSources.map((source) => source.value);
    const uniqueDynamicSources = dynamicSources.filter(
      (source) => !baseValues.includes(source.value)
    );

    // Combine base sources with unique dynamic sources
    return [...baseTrafficSources, ...uniqueDynamicSources];
  };

  return (
    <>
      <div className="attribute-flex">
        <div
          style={{
            display: "flex",
            alignItems: "end",
            padding: "0 0 2px 0",
          }}
        >
          <SearchFilterInput
            filterText={filterText}
            setFilterText={setFilterText}
            setFilteredData={setFilteredData}
            tableData={tableDataa}
            setSelectedAdList={setSelectedAdList}
            tableCompareData={tableDataComparee}
          />
        </div>
        <CommonTableDropdown
          label="Traffic Source"
          options={getTrafficSourceOptions(allTrafficeSource)}
          selectedValue={trafficSource}
          onChange={handleTrafficChange}
          className="select-box-value-trafficSource"
          style={{
            border: "1px solid #D5D900",
            padding: "6px 8px",
          }}
        />
        <CommonTableDropdown
          label="Attribute Type"
          options={attributeOptions}
          selectedValue={attribute}
          onChange={handleSelect} // Your existing handler
          className="select-box-value-attribute"
          style={{
            border: "1px solid #D5D900",
            padding: "6px 8px",
          }}
        />
      </div>
    </>
  );
};

export default CustomSubHeaderComponent;
