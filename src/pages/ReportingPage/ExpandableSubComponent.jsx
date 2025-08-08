import React, { useCallback, useMemo, useState } from "react";
import {
  calculateComparison,
  formatNumber,
  GetCustomFormulaValue,
  truncateString,
} from "../../utils";

import DataTable from "react-data-table-component";
import SalesPopup from "./SalesPopup";
import { MdArrowDropDown } from "react-icons/md";
import RenderReportingCell from "./RenderReportingCell";
import TableHoverBtn from "../../components/Reporting/TableHoverBtn";
import { fallBackImg } from "../../assets";
import { useDispatch, useSelector } from "react-redux";
import { setHoverId } from "../../redux/reducers/chatBotSlice";
import AdBreakdownOnTable from "../../components/adBreakdown/AdBreakdownOnTable";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";
import { useTableSortWithRef } from "../../hooks/useTableSortWithRef";

const customStyles3 = {
  headRow: {
    style: {
      color: "white",
      background: "#1B1C1E",
      borderBottom: "1px solid white",
    },
  },
  cells: {
    style: {
      background: "#1B1C1E",
      color: "white",
      zIndex: 0,
    },
  },
};

const ExpandableSubComponent = ({
  campaign_id,
  trafficSource,
  originalAds,
  compareAds,
  openPopup,
  sortingRef,
  columnConfigs,
}) => {
  const dispatch = useDispatch();

  const { reportingFBLonlyAccess } = useSelector(
    (state) => state.trafficSource
  );
  const { hasAccess } = useFeatureAccess();

  const columns = React.useMemo(() => {
    return [
      {
        name: "AD NAME",
        columnName: "ad_name",
        selector: (row) => row.ad_name,
        sortable: true,
        cell: (row) => (
          <div
            className="ai-btn chart-btn-container"
            onMouseLeave={() => dispatch(setHoverId(null))}
            onMouseEnter={() => dispatch(setHoverId(row.id))}
            style={{
              display: "flex",
              alignItems: "center",
              position: "relative",
            }}
          >
            {/* {trafficSource === "Facebook" && <img
              src={row?.creative || fallBackImg}
              alt=""
              style={{ width: "2rem", height: "2rem", marginRight: "0.6rem" }}
              onError={(e) => {
                e.target.src = fallBackImg
              }}
            />
            } */}
            {trafficSource === "Facebook" && (
              <div style={{ position: "relative" }}>
                <img
                  src={row?.creative || fallBackImg}
                  alt=""
                  style={{
                    width: "2rem",
                    height: "2rem",
                    marginRight: "0.6rem",
                  }}
                  onError={(e) => {
                    e.target.src = fallBackImg;
                  }}
                  onMouseEnter={(e) => {
                    const hoverImg = e.target.nextSibling;
                    if (hoverImg) {
                      hoverImg.style.opacity = "1";
                      hoverImg.style.visibility = "visible";
                      hoverImg.style.transform = "scale(1)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    const hoverImg = e.target.nextSibling;
                    if (hoverImg) {
                      hoverImg.style.opacity = "0";
                      hoverImg.style.visibility = "hidden";
                      hoverImg.style.transform = "scale(0.8)";
                    }
                  }}
                />
                <img
                  src={row?.creative || fallBackImg}
                  alt=""
                  style={{
                    position: "absolute",
                    top: "-4rem",
                    left: "3rem",
                    width: "6rem",
                    height: "6rem",
                    opacity: "0",
                    visibility: "hidden",
                    transform: "scale(0.8)",
                    transition: "all 0.3s ease",
                    // zIndex: "9999",
                    border: "2px solid #fff",
                    borderRadius: "4px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                    // pointerEvents: "none",
                    backgroundColor: "#fff",
                    zIndex: "999999999 !important",
                  }}
                  onError={(e) => {
                    e.target.src = fallBackImg;
                  }}
                />
              </div>
            )}
            <span style={{ display: "flex", flexDirection: "column" }}>
              <span title={row.ad_name}>{truncateString(row.ad_name, 40)}</span>
              {reportingFBLonlyAccess && (
                <>
                  {hasAccess("REPORTING_ADBREAKDOWN") && (
                    <AdBreakdownOnTable
                      click_id={row.id}
                      campaign_id={campaign_id}
                      data_level={"ad"}
                      name={row.ad_name}
                    />
                  )}
                  <TableHoverBtn tableLevel={"ad"} row={row} />
                </>
              )}
            </span>
          </div>
        ),
        sortFunction: (a, b) => a.ad_name.localeCompare(b.ad_name),
        minWidth: "380px",
        style: {
          position: "sticky !important",
          left: "48px",
          zIndex: 9,
        },
        headerStyle: {
          position: "sticky ",
          top: 0,
          zIndex: 1,
        },
      },
      {
        name: "Status",
        selector: (row) => row?.ad_status,
        sortable: true,
        columnName: "ad_status",
        cell: (row) => (
          <p>
            {row?.ad_status === null || row?.ad_status === undefined
              ? "NA"
              : row?.ad_status}
          </p>
        ),
        minWidth: "120px",
        style: {
          position: "sticky !important",
          left: "420px",
          zIndex: 99,
        },
        headerStyle: {
          position: "sticky !important",
          top: 0,
          zIndex: 99,
        },
      },
      ...(columnConfigs ?? []).reduce(
        (acc, { name, field, isCustomColumn, customFormula }) => {
          if (!name) return acc;

          acc.push({
            name,
            selector: (row) => row[field],
            columnName: isCustomColumn ? name : field,
            isCustomColumn,
            customFormula,
            sortable: true,
            minWidth: "125px",
            cell: (row) =>
              RenderReportingCell(row, field, `${field}Comparison`, openPopup),
          });
          return acc;
        },
        []
      ),
    ];
  }, [columnConfigs, openPopup]);

  const mappedData = useMemo(
    () =>
      Array.isArray(originalAds) &&
        originalAds &&
        originalAds !== null &&
        originalAds
        ? originalAds.map((item) => {
          const compareItem = compareAds?.find(
            (compare) => compare.ad_id === item.ad_id
          );

          // console.log(compareAds);
          const expandSub = compareAds?.length;
          // console.log(expandSub);

          const ad_name = item.ad_name;
          // Keys to exclude from processing
          const excludeKeys = ["ad_id", "ad_name", "ad_status", "Creative"];
          // console.log('item ', item)

          // Get all keys from item excluding the ones we don't want to process
          const properties = Object.keys(item).filter(
            (key) => !excludeKeys.includes(key)
          );

          // Format item properties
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
                expandSub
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
                expandSub
              );
            });
          }

          return {
            id: item.ad_id,
            ad_name: item.ad_name,
            ad_status: item.ad_status,
            creative: item.Creative,
            ...formattedValues,
            ...comparisons,
            ...customColumnsValues,
          };
        })
        : [],
    [originalAds, compareAds]
  );

  const [isPopupOpen, setPopupOpen] = useState(false);
  const [currentadid, setCurrentadid] = useState(null);

  const closePopup = () => {
    setCurrentadid(null);
    setPopupOpen(false);
  };

  const { sortedData, handleSort } = useTableSortWithRef(mappedData, sortingRef, 'subchildTable');

  return (
    <>
      <DataTable
        className="custom-data-table2 sub-child-table"
        noHeader
        columns={columns}
        data={sortedData}
        pointerOnHover
        striped
        responsive
        onSort={handleSort}
        sortServer
        customStyles={customStyles3}
        expandableIcon={{
          collapsed: <MdArrowDropDown size={25} />,
          expanded: (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="25"
              height="25"
              fill="yellow"
              viewBox="0 0 24 24"
            >
              <path fill="yellow" d="M7 10l5 5 5-5H7z" />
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
};

export default React.memo(ExpandableSubComponent);
