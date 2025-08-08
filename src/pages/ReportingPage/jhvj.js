import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BsArrowDown, BsArrowUp } from "react-icons/bs";
import ReactDOM from "react-dom";
import { MdArrowDropUp } from "react-icons/md";
import DataTable from "react-data-table-component";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

import { ReportDetailsLoader } from "../../components";
import {
  transformToInternationalNumber,
  truncateString,
  formatNumber,
  calculateComparison,
  GetCustomFormulaValue,

} from "../../utils";
import SalesPopup from "./SalesPopup";
import UserJourney from "./UserJourney";
import { useDispatch, useSelector } from "react-redux";
import ExpandableComponent from "./ExpandableComponent";
import RenderReportingCell from "./RenderReportingCell";
import TableHoverBtn from "../../components/Reporting/TableHoverBtn";
import { setIsLeadClick } from "../../redux/reducers/tableDataSlice";
import { setHoverId } from "../../redux/reducers/chatBotSlice";

// let customToggle;

// Select the element by its data-column-id attribute
const columnElement = document.querySelector('[data-column-id="1"]');
const select = { selector: (row) => console.log(row) };

// Apply the sticky styles to the selected element
if (columnElement) {
  columnElement.style.position = "sticky";
  columnElement.style.left = "0";
  columnElement.style.zIndex = "1";

  // Adjust other styles as needed, such as backgroundColor
}
const customStyles = {
  headRow: {
    style: {
      backgroundColor: "#27292D",
      color: "#DBFF00",
      borderBottom: "1px solid white",
    },
  },
  cells: {
    style: {
      backgroundColor: "#27292D",
      color: "white",
    },
  },
};

// Common styles for sticky columns
const stickyColumnStyles = {
  position: "sticky",
  top: "0px",
  left: "48px",
  zIndex: 1,
  overflow: "visible",
};

const stickyHeaderStyles = {
  position: "sticky",
  top: 0,
  zIndex: 1,
};

const ReportDetails = ({
  filteredData,
  tableDataa,
  tableDataFetching,
  isFetchingTablee,
  trafficSource,
  selectedAdList,
  columnConfigs,
  isPopupOpentwo,
  setPopupOpentwo,
  closePopupJorney,
  // toggle
}) => {
  const sortingRef = useRef({
    mainTableColumn: "spend",
    mainTableSortDirection: "desc",
    childTableColumn: "",
    childTableSortDirection: "asc",
    subchildTableColumn: "",
    subChildTableSortDirection: "asc",
  });
  // customToggle = toggle;

  const dispatch = useDispatch()
  const data = useSelector((state) => state.userJourney);
  let { isFetching: isCustomizeColumnsFetching } = useSelector(
    (state) => state.customizeColumns
  );

  const secondFilter =
    Array.isArray(filteredData) && filteredData.length > 1
      ? filteredData[1]
      : null;

  // console.log(secondFilter);
  const secondFilterLength = secondFilter?.campaign?.length;


  const columns2 = (openPopup, columnConfigs) => {
    return [
      {
        name: "CAMPAIGN NAME",
        selector: (row) => row.category,
        columnName: "category",
        sortable: true,
        cell: (row) => (
          <>
            <div
              className="ai-btn sticky-header-cell"
              onMouseLeave={() => dispatch(setHoverId(null))}
              onMouseEnter={() => dispatch(setHoverId(row.id))}
              style={{ position: "relative" }}
            >
              {/* <span data-tooltip-id="reporting-table-column" id="reporting-table-column" className="sticky-column" title={row?.category}>
            {truncateString(row?.category, 30)}
          </span> */}
              <span className="sticky-column" title={row?.category}>
                {truncateString(row?.category, 30)}
              </span>
              <TableHoverBtn
                tableLevel={"campaign"}
                row={row}
              />
            </div>
          </>
        ),
        minWidth: "273px",
        style: stickyColumnStyles,
        headerStyle: stickyHeaderStyles,

      },
      {
        name: "Status",
        selector: (row) => row?.campaign_status,
        columnName: "status",
        cell: (row) => <p>{(row?.campaign_status === null || row?.campaign_status === undefined) ? 'NA' : row?.campaign_status}</p>,
        minWidth: "120px",
        style: { ...stickyColumnStyles, left: "300px" },
        headerStyle: stickyHeaderStyles,
      },

      ...(columnConfigs ?? []).reduce((acc, { name, field, isCustomColumn, customFormula, isAdded }) => {
        if (!name) return acc; // Skip invalid entries
        if (isCustomColumn && !isAdded) return acc
        acc.push({
          name,
          selector: (row) => row[field],
          columnName: field,
          sortable: true,
          ...(name === "New Visits* %" && { minWidth: "110px" }), // Conditionally add minWidth

          cell: (row) => {
            return RenderReportingCell(row, field, `${field}Comparison`, openPopup)
          },
        });

        return acc;
      }, []),
    ];
  };

  const mappedData = useMemo(() => {
    if (!Array.isArray(filteredData) || !filteredData[0]?.campaign) return [];
    // console.log('filteredData ++ ', filteredData)
    return filteredData[0].campaign.map((item) => {
      const compareItem =
        filteredData[1]?.campaign?.find(
          (compare) => compare.campaign_id === item.campaign_id
        ) || null;

      // Keys to exclude from processing
      const excludeKeys = ["campaign_id", "campaign_name", "ad_sets", "campaign_status"];

      // Get all keys from item excluding the ones we don't want to process
      const properties = Object.keys(item).filter(
        (key) => !excludeKeys.includes(key)
      );

      // Format item properties
      const formattedValues = {};
      properties?.forEach((prop) => {
        formattedValues[prop] = formatNumber(item[prop]);
      });

      // adding custom columns values
      const customCoulmns = columnConfigs?.filter((col) => col.isCustomColumn)
      const customColumnsValues = Object.fromEntries(
        customCoulmns.map(col => [col.field, GetCustomFormulaValue(formattedValues, col.customFormula)])
      );

      // Initialize compValues with formatted item values
      let compValues = {};

      //compare values for custom columns

      const comparisons = {};
      if (compareItem) {
        // Update compValues with formatted compareItem properties
        Object.keys(compareItem)?.forEach((prop) => {
          compValues[prop] = formatNumber(compareItem[prop]);
        });

        // Calculate comparisons
        properties?.forEach((prop) => {
          const comparisonName = `${prop}Comparison`;
          comparisons[comparisonName] = calculateComparison(
            formattedValues[prop],
            compValues[prop],
            secondFilterLength
          );
        });


        const compareDataForCustomColumns = Object.fromEntries(
          customCoulmns.map(col => [`${col.field}`, GetCustomFormulaValue(compareItem, col.customFormula)])
        );
        Object.keys(customColumnsValues).forEach(col => {
          const comparisonName = `${col}Comparison`;
          comparisons[comparisonName] = calculateComparison(
            customColumnsValues[col],
            compareDataForCustomColumns[col],
            secondFilterLength
          );
        })

      }


      return {
        id: item.campaign_id,
        category: item.campaign_name,
        campaign_status: item.campaign_status,
        ad_sets: item.ad_sets,
        ...formattedValues,
        ...comparisons,
        ...customColumnsValues,
      };
    });
  }, [filteredData, secondFilterLength, formatNumber, columnConfigs]);

  const [isPopupOpen, setPopupOpen] = useState(false);
  // const [isPopupOpentwo, setPopupOpentwo] = useState(false);
  const [currentadid, setCurrentadid] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});

  const openPopup = useCallback((value, isLead = false) => {
    setCurrentadid(value);
    setPopupOpen(true);

    if (isLead) {
      dispatch(setIsLeadClick(true))
    }
  }, []);

  const closePopup = () => {
    setCurrentadid(null);
    setPopupOpen(false);
  };

  // const closePopupJorney = () => {
  //   // setCurrentadid(null);
  //   setPopupOpentwo(false);
  // };

  const handleRowExpand = useCallback((row) => {
    setExpandedRows((prev) => {
      // Create a new state object
      const newState = { ...prev };
      // Toggle the expanded state for this row
      newState[row.id] = !prev[row.id];
      return newState;
    });
  }, []);

  const [dir, setDir] = useState({
    dir: "desc",
    columnName: "spend",
  });
  
  const handleSort = useCallback((column, direction) => {
    sortingRef.current.mainTableColumn = column.columnName;
    sortingRef.current.mainTableSortDirection = direction;
    setDir({
      dir: sortingRef.current.mainTableSortDirection,
      columnName: sortingRef.current.mainTableColumn,
    });
  }, []);

  const sortedData = useMemo(() => {
    if (!sortingRef.current.mainTableColumn) return mappedData;

    return [...mappedData].sort((a, b) => {
      if (typeof a[sortingRef.current.mainTableColumn] === "string") {
        // For strings, use localeCompare()
        return sortingRef.current.mainTableSortDirection === "asc"
          ? a[sortingRef.current.mainTableColumn].localeCompare(
            b[sortingRef.current.mainTableColumn]
          )
          : b[sortingRef.current.mainTableColumn].localeCompare(
            a[sortingRef.current.mainTableColumn]
          );
      } else {
        // For numbers, use subtraction
        return sortingRef.current.mainTableSortDirection === "asc"
          ? a[sortingRef.current.mainTableColumn] -
          b[sortingRef.current.mainTableColumn]
          : b[sortingRef.current.mainTableColumn] -
          a[sortingRef.current.mainTableColumn];
      }
    });
  }, [
    mappedData,
    sortingRef.current.mainTableSortDirection,
    sortingRef.current.mainTableColumn,
    filteredData,
    columnConfigs,
  ]);

  useEffect(() => {
    // Create a new state object based on the selectedAdList
    const newExpandedState = {};

    if (selectedAdList === "ad") {
      // When "ad" is selected, pre-initialize all campaigns and ad sets as expanded
      if (Array.isArray(filteredData) && filteredData[0]?.campaign) {
        filteredData[0].campaign.forEach((campaign) => {
          newExpandedState[campaign.campaign_id] = true;

          campaign.ad_sets?.forEach((adSet) => {
            newExpandedState[adSet.ad_set_id] = true;
          });
        });
      }

    } else if (selectedAdList === "ad_set") {
      // When "ad_set" is selected, only campaigns start expanded
      // Add a check before accessing filteredData[0]
      if (
        filteredData &&
        filteredData.length > 0 &&
        filteredData[0]?.campaign
      ) {
        filteredData[0].campaign.forEach((campaign) => {
          newExpandedState[campaign.campaign_id] = true;
        });
      }
    }
    // For "campaign" or "" selectedAdList, all start collapsed (empty object)

    // Apply the new expanded state
    setExpandedRows(newExpandedState);
  }, [selectedAdList, filteredData]);

  return (
    <>
      <div className="small-box-cont">
        {
          // isCustomizeColumnsFetching ?
          //   <ReportDetailsLoader /> :
          <DataTable
            progressPending={tableDataFetching || isFetchingTablee}
            progressComponent={<ReportDetailsLoader />}
            className="custom-data-table2  "
            noHeader
            columns={columns2(openPopup, columnConfigs)}
            // columns={columns2(openPopup, handleSort)}
            data={tableDataFetching || isFetchingTablee ? [] : sortedData}
            pointerOnHover
            striped
            responsive
            pagination
            expandableRows
            onSort={handleSort}
            sortServer