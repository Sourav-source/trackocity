import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  calculateComparison,
  formatNumber,
  GetCustomFormulaValue,
  transformToInternationalNumber,
  truncateString,
} from "../../utils";
import { BsArrowDown, BsArrowUp } from "react-icons/bs";
import { MdArrowDropUp } from "react-icons/md";
import DataTable from "react-data-table-component";
import SalesPopup from "./SalesPopup";
import ExpandableSubComponent from "./ExpandableSubComponent";
import RenderReportingCell from "./RenderReportingCell";
import TableHoverBtn from "../../components/Reporting/TableHoverBtn";
import { useDispatch, useSelector } from "react-redux";
import { setHoverId } from "../../redux/reducers/chatBotSlice";
import AdBreakdownOnTable from "../../components/adBreakdown/AdBreakdownOnTable";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";
import { useTableSortWithRef } from "../../hooks/useTableSortWithRef";

const customStyles2 = {
  headRow: {
    style: {
      backgroundColor: "#313439",
      color: "#FF7B00;",
      borderBottom: "1px solid white",
    },
  },
  cells: {
    style: {
      backgroundColor: "#313439",
      color: "white",
    },
  },
};

// Common styles for sticky columns
const stickyColumnStyles = {
  position: "sticky !important",
  left: "48px",
  zIndex: 5,
};

const stickyHeaderStyles = {
  position: "sticky !important",
  top: 0,
  zIndex: "5",
  backgroundColor: "#313439",
  color: "#DBFF00",
};

const ExpandableComponent = (
  ({
    campaign_id,
    trafficSource,
    selectedAdList,
    originalAdSets,
    compareAdSets,
    sortingRef,
    expandedRows,
    handleRowExpand,
    openPopup,
    columnConfigs,
    setExpandedRows,
  }) => {
    const dispatch = useDispatch()
    const { reportingFBLonlyAccess } = useSelector((state) => state.trafficSource);
    const { hasAccess } = useFeatureAccess();
    const columns = () => {
      return [
        {
          name: "AD SET NAME",
          columnName: "ad_set_name",
          selector: (row) => row.ad_set_name,
          sortable: true,
          cell: (row) => (
            <div
              className="ai-btn chart-btn-container"
              onMouseLeave={() => dispatch(setHoverId(null))}
              onMouseEnter={() => dispatch(setHoverId(row.id))}
              style={{ position: "relative" }}
            >
              <span title={row.ad_set_name}>
                {truncateString(row.ad_set_name, 45)}
              </span>
              {reportingFBLonlyAccess && <>
                {hasAccess("REPORTING_ADBREAKDOWN") && <AdBreakdownOnTable click_id={row.id} data_level={"adset"} campaign_id={campaign_id} name={row.ad_set_name} />}
                <TableHoverBtn tableLevel={"adset"} row={row} />
              </>
              }
            </div>
          ),
          sortFunction: (a, b) => a.ad_set_name.localeCompare(b.ad_set_name),
          // minWidth: "250px", // Increase the width here
          minWidth: "353px", // Increase the width here
          style: stickyColumnStyles,
          headerStyle: stickyHeaderStyles,
        },
        {
          name: "Status",
          columnName: "ad_set_status",
          selector: (row) => row?.ad_set_status,
          sortable: true,
          cell: (row) => {
            return (
              <span>
                {row?.ad_set_status === null || row?.ad_set_status === undefined
                  ? "NA"
                  : row?.ad_set_status}
              </span>
            );
          },

          minWidth: "120", // Increase the width here
          style: { ...stickyColumnStyles, left: "420px" },
          headerStyle: stickyHeaderStyles,
        },

        ...(columnConfigs ?? []).reduce(
          (acc, { name, field, isCustomColumn, customFormula }) => {
            if (!name) return acc; // Skip invalid entries

            acc.push({
              name,
              selector: (row) => row[field],
              columnName: isCustomColumn ? name : field,
              isCustomColumn,
              customFormula,
              sortable: true,
              minWidth: "125px",
              cell: (row) => {
                return RenderReportingCell(
                  row,
                  field,
                  `${field}Comparison`,
                  openPopup
                );
              },
            });
            return acc;
          },
          []
        ),
      ];
    };

    const mappedData = useMemo(
      () =>
        Array.isArray(originalAdSets) &&
          originalAdSets &&
          originalAdSets !== null &&
          originalAdSets
          ? originalAdSets?.map((item) => {
            const ad_set_name = item.ad_set_name;
            const compareItem = compareAdSets?.find(
              // (compare) => compare.campaign_id === item.campaign_id
              (compare) => compare.ad_set_id === item.ad_set_id
            );

            // console.log(compareAdSets);
            const expandShow = compareAdSets?.length;

            const excludeKeys = [
              "campaign_name",
              "ad_set_id",
              "ad_set_name",
              "ad_set_status",
            ];

            // Get all keys from item excluding the ones we don't want to process
            const properties = Object.keys(item).filter(
              (key) => !excludeKeys.includes(key)
            );

            const formattedValues = {};
            properties.forEach((prop) => {
              formattedValues[prop] = formatNumber(item[prop]);
            });

            // adding custom columns values
            const customCoulmns = columnConfigs?.filter(
              (col) => col.isCustomColumn
            );
            const customColumnsValues = Object.fromEntries(
              customCoulmns.map((col) => [
                col.field,
                GetCustomFormulaValue(formattedValues, col.customFormula),
              ])
            );

            const comparisons = {};

            if (compareItem) {
              // Initialize compValues with formatted item values
              let compValues = {};
              if (compareItem) {
                // Update compValues with formatted compareItem properties
                Object.keys(compareItem).forEach((prop) => {
                  compValues[prop] = formatNumber(compareItem[prop]);
                });
              }

              // Calculate comparisons
              properties.forEach((prop) => {
                const comparisonName = `${prop}Comparison`;
                comparisons[comparisonName] = calculateComparison(
                  formattedValues[prop],
                  compValues[prop],
                  expandShow
                );
              });

              const compareDataForCustomColumns = Object.fromEntries(
                customCoulmns.map((col) => [
                  `${col.field}`,
                  GetCustomFormulaValue(compareItem, col.customFormula),
                ])
              );

              Object.keys(customColumnsValues).forEach((col) => {
                const comparisonName = `${col}Comparison`;
                comparisons[comparisonName] = calculateComparison(
                  customColumnsValues[col],
                  compareDataForCustomColumns[col],
                  expandShow
                );
              });
            }

            return {
              // id: item.campaign_id,
              id: item.ad_set_id,
              category: item.campaign_name,
              ad_set_status: item.ad_set_status,

              ad_set_name: ad_set_name,
              ...formattedValues,
              ...comparisons,
              ...customColumnsValues,
            };
          })
          : [],
      [originalAdSets, compareAdSets]
    );

    const [isPopupOpen, setPopupOpen] = useState(false);
    const [currentadid, setCurrentadid] = useState(null);

    const closePopup = () => {
      setCurrentadid(null);
      setPopupOpen(false);
    };

    const { sortedData, handleSort } = useTableSortWithRef(mappedData, sortingRef, 'childTable');

    return (
      <>
        <div className="small-box-one"></div>
        <DataTable
          onSort={handleSort}
          sortServer
          className="custom-data-table2 child-table"
          noHeader
          columns={columns()}
          // columns={columns(openPopup)}
          data={sortedData}
          pointerOnHover
          striped
          responsive
          expandableRows
          openPopup={openPopup}
          //   // pagination

          // expandableRowExpanded={(row) => {
          //   // console.log(expanded)
          //   return Object.keys(expandedRows).length !== 0 &&
          //     selectedAdList === ""
          //     ? expandedRows[row.id]
          //     : selectedAdList === "campaign"
          //     ? expandedRows[row.id]
          //     : selectedAdList === "ad";
          // }}
          // expandableRowExpanded={(row) => {
          //   let test = toggleRow.current ? expandedRows[row.id] : false
          //   return selectedAdList === "" ? expandedRows[row.id] : test
          // }}

          // For the Ad Set Level table
          // expandableRowExpanded={(row) => {
          //   // When selectedAdList is "ad", use the expandedRows state
          //   if (selectedAdList === "ad") {
          //     // If this row doesn't have a state yet, consider it expanded
          //     return expandedRows[row.id] === undefined
          //       ? true
          //       : expandedRows[row.id];
          //   }
          //   // Otherwise, continue with existing logic
          //   else if (["ad_set", "campaign"].includes(selectedAdList)) {
          //     return !!expandedRows[row.id];
          //   }
          //   return false;
          // }}
          // onRowExpandToggled={(expanded, row) => {
          //   // Ensure the state is initialized during first click
          //   if (selectedAdList === "ad" && expandedRows[row.id] === undefined) {
          //     // First click - initialize with 'true' (expanded) so toggling will collapse it
          //     setExpandedRows((prev) => ({
          //       ...prev,
          //       [row.id]: true,
          //     }));
          //   }

          //   // Then proceed with the normal toggle
          //   handleRowExpand(row);
          // }}
          // Ad Set level
          expandableRowExpanded={(row) => {
            // Use the calculated state from expandedRows
            return !!expandedRows[row.id];
          }}
          onRowExpandToggled={(expanded, row) => {
            // Ensure the state is initialized during first click
            if (selectedAdList === "ad" && expandedRows[row.id] === undefined) {
              // First click - initialize with 'true' (expanded) so toggling will collapse it
              setExpandedRows((prev) => ({
                ...prev,
                [row.id]: true,
              }));
            }

            // Then proceed with the normal toggle
            handleRowExpand(row);
          }}
          expandableRowsComponent={(row) => {
            const currentCampaign = row.data;
            // console.log("row", currentCampaign);

            // const originalCampaign = originalAdSets.find(
            //   (campaign) => campaign.campaign_id === currentCampaign.id
            // );
            const originalCampaign = originalAdSets.find(
              (campaign) => campaign.ad_set_id === currentCampaign.id
            );

            const originalAds = originalCampaign ? originalCampaign.ads : [];
            // console.log(originalAdSets);
            // const compareCampaign = compareAdSets.find(
            //   (campaign) => campaign.campaign_id === currentCampaign.id
            // );
            const compareCampaign = compareAdSets.find(
              (campaign) => campaign.ad_set_id === currentCampaign.id
            );
            const compareAds = compareCampaign ? compareCampaign.ads : [];
            // console.log(compareAdSets);
            return (
              <ExpandableSubComponent
                campaign_id={campaign_id}
                sortingRef={sortingRef}
                originalAds={originalAds}
                compareAds={compareAds}
                trafficSource={trafficSource}
                expandedRows={expandedRows}
                handleRowExpand={handleRowExpand}
                openPopup={openPopup}
                columnConfigs={columnConfigs}
              />
            );
          }}
          customStyles={customStyles2}
          expandableIcon={{
            collapsed: (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="25"
                height="25"
                fill="yellow"
                viewBox="0 0 24 24"
              >
                <path fill="white" color="yellow" d="M7 10l5 5 5-5H7z" />
              </svg>
            ),
            expanded: (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="25"
                height="25"
                viewBox="0 0 24 24"
                fill="yellow"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path fill="yellow" d="M7 14l5-5 5 5" />
              </svg>
            ),
          }}
        />
        {isPopupOpen && (
          <SalesPopup
            isPopupOpen={isPopupOpen}
            isPopupFn={setPopupOpen}
            closePopup={closePopup}
            adid={currentadid}
            trafficSource={trafficSource}
          />
        )}
      </>
    );
  }
);

export default React.memo(ExpandableComponent);
