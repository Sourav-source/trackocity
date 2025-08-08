import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FcGoogle } from "react-icons/fc";
import { fbLogo, linkedinlogo } from "../../assets";
import DataTable from "react-data-table-component";
import TrafficSourceCell from "./TrafficSourceCell";
import CustomTitle from "./CustomTitle";
import CustomSubHeaderComponent from "./CustomSubHeaderComponent";
import { transformToInternationalNumber, formatNumber, GetCustomFormulaValue } from "../../utils";
import { BsArrowDown } from "react-icons/bs";
import { BsArrowUp } from "react-icons/bs";
import "./styles.css";
import { LastReportLoader, Popup } from "../../components";
import { setCompareDate } from "../../redux/reducers/dateSlice";
import { IoInformationCircleOutline } from "react-icons/io5";
import CustomizeColumnPopup from "../../components/Reporting/customizeColmunBtn/CustomizeColumnPopup";

const customStyles1 = {
  subHeader: {
    style: {
      backgroundColor: "inherit",
      color: "white",
      border: "none",
      padding: "16px 16px",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: "10px",
    },
  },
  headRow: {
    style: {
      color: "#b3b703",
      border: "none",
      backgroundColor: "#1b1c1e",
    },
  },
  cells: {
    style: {
      backgroundColor: "#424448",
      color: "white",
    },
  },
};

const renderReportingCell = (row, fieldName, comparisonFieldName) => {
  let value = row[fieldName];
  const comparisonValue = row[comparisonFieldName];

  const displayValue = () => {
    if (fieldName === "Revenue" || fieldName === "Spend") {
      if (
        value !== -1 &&
        value != "-1" &&
        value !== null &&
        value !== undefined
      ) {
        const cleanedStr = value?.replace(/,/g, "");
        const num = parseFloat(cleanedStr);
        value = Math.round(num);
      }
    }

    return value == -1 ||
      value === "-1" ||
      value === null ||
      value === undefined
      ? "-"
      : transformToInternationalNumber(value);
  };

  const getColor = () => {
    if (fieldName === "CPC" || fieldName === "CPM") {
      return comparisonValue < 0 ? "#00E723" : "red";
    }
    if (
      comparisonFieldName === "CPAComparison" ||
      comparisonFieldName === "nCPAComparison"
    ) {
      return comparisonValue > 0 ? "red" : "#00E723";
    }
    // Default color logic
    return comparisonValue < 0 ? "red" : "#00E723";
  };

  return (
    <div className="reporting-cell">
      <span title={value}>{displayValue()}</span>
      {comparisonValue !== null && comparisonValue !== undefined && (
        <span
          title={comparisonValue}
          style={{
            fontSize: "11px",
            color:
              comparisonValue === "-" ||
                typeof comparisonValue !== "number" ||
                comparisonValue < 0
                ? "red"
                : "#00E723",
          }}
        >
          {comparisonValue === "-" ? (
            <span style={{ color: "red" }}>-</span>
          ) : comparisonValue < 0 ? (
            <>
              <BsArrowDown style={{ color: getColor() }} />
              <span
                style={{ color: getColor() }}
              >{`(${comparisonValue}%)`}</span>
            </>
          ) : (
            <>
              <BsArrowUp style={{ color: getColor() }} />
              <span
                style={{ color: getColor() }}
              >{`(${comparisonValue}%)`}</span>
            </>
          )}
        </span>
      )}
    </div>
  );
};

const sanitizeId = (id) => id?.replace(/[^a-zA-Z0-9_-]/g, "");

const columns1 = (columnConfigs, tableDataFetching) => {
  const nameColumn = (name, formula = undefined, id, customFormula) => {
    if (formula || customFormula) {


      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "2px",
            minWidth: name === "New Visits* %" && "110px",
            position: "relative",
          }}
        >
          <span>{name}</span>
          <span
            key={customFormula ? sanitizeId(customFormula + id) : id}
            id={customFormula ? sanitizeId(customFormula + id) : id}
          >
            <IoInformationCircleOutline
              // id={customFormula ? customFormula.replace(/[\s+\-*/%]/g, '').toLowerCase() : id}
              size={15}
              style={{ cursor: "pointer", position: "relative" }}
            />
          </span>
        </div>
      );
    }
    return name;
  };

  return [
    {
      name: "TRAFFIC SOURCE",
      cell: (row) => <TrafficSourceCell tableDataFetching={tableDataFetching} row={row} />,
      minWidth: "420px",
      paddingLeft: "20px",
    },
    {
      name: "Status",
      cell: (row) => <p>-</p>,
      minWidth: "120px",
      paddingLeft: "20px",
      style: {
        position: "sticky",
        top: "0px",
        left: "420px",
        zIndex: 1,
        overflow: "visible",
      },
      headerStyle: {
        position: "sticky",
        top: 0,
        zIndex: 1,
      },
    },
    ...(columnConfigs ?? []).reduce((acc, { name, field, formula, id, customFormula, isCustomColumn }) => {
      if (!name) return acc;


      acc.push({
        name: nameColumn(name, formula, id, customFormula),
        selector: (row) => row[field],
        columnName: field,
        minWidth: "125px",
        cell: (row) => {

          if (tableDataFetching) {
            return '-'
          }

          return renderReportingCell(row, field, `${field}Comparison`)
        }
      });

      return acc;
    }, []),
  ];
};

const LastReport = ({
  setFilterText,
  filterText,
  setFilteredData,
  setDate,
  tableDataa,
  tableDataComparee,
  tableDataFetching,
  isFetchingTablee,
  attribute,
  setAttribute,
  trafficSource,
  setTrafficSource,
  setSelectedAdList,
  selectedAdList,
  maindata,
  columnConfigs,

}) => {
  const expandShow = maindata ? maindata[1]?.campaign.length : 0;

  const safeNumber = (val) => {
    const num = parseFloat(val);
    return isNaN(num) ? 0 : num;
  };

  const safeDivide = (numerator, denominator) => {
    const num = safeNumber(numerator);
    const denom = safeNumber(denominator);
    return denom === 0 ? "-" : num / denom;
  };

  let item = {};

  if (Array.isArray(maindata) && maindata.length > 0 && maindata[0]) {
    if (filterText === "") {
      item = maindata[0];
    } else {
      // Decide source array based on selectedAdList
      const campaigns = maindata[0]?.campaign || [];

      let sourceArray = [];
      if (selectedAdList === "campaign") {
        sourceArray = campaigns;
      } else if (selectedAdList === "ad_set") {
        sourceArray = campaigns.flatMap((c) => c.ad_sets || []);
      } else if (selectedAdList === "ad") {
        sourceArray = campaigns.flatMap((c) =>
          (c.ad_sets || []).flatMap((as) => as.ads || [])
        );
      }

      let total = {
        Spend: 0,
        Impression: 0,
        Sales: 0,
        Clicks: 0,
        Revenue: 0,
        Cost: 0,
        "Reported Rev": 0,
        "Reported Sale": 0,
        "New Visits": 0,
        nSales: 0,
        nRevenue: 0,
        nSpend: 0,
        nvisitor: 0,
        CancelOrder: 0,
        CancelRev: 0,
        Leads: 0,
      };

      // Aggregate totals
      sourceArray.forEach((obj) => {
        Object.keys(total).forEach((key) => {
          total[key] += safeNumber(obj[key]);
        });
      });

      const grossProfit = total.Revenue - total.Cost;

      item = {
        Spend: total.Spend,
        Impression: total.Impression,
        Sales: total.Sales,
        Clicks: total.Clicks,
        Revenue: total.Revenue,
        Cost: total.Cost,
        "Reported Rev": total["Reported Rev"],
        "Reported Sale": total["Reported Sale"],
        "New Visits": total["New Visits"],
        nSales: total.nSales,
        nRevenue: total.nRevenue,
        nSpend: total.nSpend,
        CancelOrder: total.CancelOrder,
        CancelRev: total.CancelRev,

        AOV: safeDivide(total.Revenue, total.Sales),
        CPM: safeDivide(total.Spend * 1000, total.Impression),
        CPA: safeDivide(total.Spend, total.Sales),
        CPC: safeDivide(total.Spend, total.Clicks),
        "CTR %": safeDivide(total.Clicks * 100, total.Impression),
        "CR %": safeDivide(total.Sales * 100, total.Clicks),
        ROAS: safeDivide(total.Revenue, total.Spend),
        "Gross Profit": grossProfit,
        "Gross Margin %": safeDivide(grossProfit * 100, total.Revenue),
        Profit: total.Revenue - total.Spend,
        "Reported ROAS": safeDivide(total["Reported Rev"], total.Spend),
        "Reported CPA": safeDivide(total.Spend, total["Reported Sale"]),
        "New Visits %": safeDivide(total["New Visits"] * 100, total.Clicks),

        eCPNV: safeDivide(total.Spend, total["New Visits"]),
        nCPA: safeDivide(total.Spend, total.nSales),
        "nCTR %": safeDivide(total["New Visits"] * 100, total.Impression),
        nCPC: safeDivide(total.Spend, total["New Visits"] + total.nvisitor),
        "nCR %": safeDivide(
          total.nSales * 100,
          total["New Visits"] + total.nvisitor
        ),
        nROAS: safeDivide(total.nRevenue, total.Spend),
        nAOV: safeDivide(total.nRevenue, total.nSales),
        Leads: total.Leads,
        CPL: safeDivide(total.Spend, total.Leads),
      };

      // Fill missing fields
      if (maindata[0]) {
        // Get all keys from maindata[0]
        const allKeys = Object.keys(maindata[0]);

        // Process remaining fields
        allKeys.forEach((key) => {
          if (!Object.hasOwn(item, key)) {
            let sum = 0;
            sourceArray.forEach((obj) => {
              sum += safeNumber(obj[key]);
            });
            item[key] = isNaN(sum) || sum === 0 ? "-" : sum;
          }
        });
      }
    }
  }

  // Initialize comparison metrics
  let compMetrics = {};

  // Access comparison data
  const compItem =
    Array.isArray(maindata) && maindata.length > 1 ? maindata[1] : {};

  if (compItem) {
    if (Object.keys(compItem).length > 0) {
      Object.keys(compItem).forEach((key) => {
        compMetrics[key] = compItem[key] || 0;
      });
    }
  }

  // Comparison helper function
  const calculateComparison = (value, compValue) => {
    if (expandShow > 0 && compValue !== -1 && compValue !== 0) {
      const comparison = formatNumber(
        ((value - compValue) / Math.abs(compValue)) * 100
      );

      // return comparison === 0 ? null : comparison;
      return comparison === 0 ? null : parseFloat(comparison.toFixed(1));
    }
    return null;
  };

  const formattedValues = {};
  let comparesions = {};
  let customColumnsValues = {};

  if (item) {
    const { campaign, ...otherItems } = item;

    Object.keys(otherItems).forEach((key) => {
      formattedValues[key] = transformToInternationalNumber(
        formatNumber(item[key])
      );
    });

    // adding custom columns values
    const customCoulmns = columnConfigs?.filter((col) => col.isCustomColumn)
    customColumnsValues = Object.fromEntries(
      customCoulmns.map(col => [col.field, GetCustomFormulaValue(formattedValues, col.customFormula)])
    );


    Object.keys(otherItems).forEach((key) => {
      comparesions[`${key}Comparison`] = calculateComparison(
        item[key],
        compMetrics[key]
      );
    });


    const compareDataForCustomColumns = Object.fromEntries(
      customCoulmns.map(col => [`${col.field}`, GetCustomFormulaValue(compMetrics, col.customFormula)])
    );
    Object.keys(customColumnsValues).forEach(col => {
      const comparisonName = `${col}Comparison`;
      comparesions[comparisonName] = calculateComparison(
        customColumnsValues[col],
        compareDataForCustomColumns[col]

      );
    })

  }

  // Create data1 with formatted values
  const data1 = [
    {
      src:
        trafficSource === "Google" ? (
          <FcGoogle style={{ width: "16px", height: "16px" }} />
        ) : trafficSource === "Facebook" ? (
          <img
            src={fbLogo}
            alt="fbook"
            style={{ width: "16px", height: "16px" }}
          />
        ) : trafficSource === "LinkedIn" ? (
          <img
            src={linkedinlogo}
            alt="ln"
            style={{ width: "16px", height: "16px" }}
          />
        ) : (
          ""
        ),
      trafficSource:
        trafficSource === "Google" ? (
          "Google"
        ) : trafficSource === "Facebook" ? (
          "Facebook"
        ) : trafficSource === "LinkedIn" ? (
          "LinkedIn"
        ) : (
          <>
            {" "}
            <div style={{ width: "16px", height: "16px" }}></div>{" "}
            {/*empty jsx for when no logo */}
            {trafficSource}
          </>
        ),

      ...formattedValues,
      ...comparesions,
      ...customColumnsValues
    },
  ];

  // const { tableData, isFetching } = table;

  const [selectedDates, setSelectedDates] = useState([]);
  const [selectedCompareDates, setSelectedCompareDates] = useState([]);
  const [isPopupOpen, setPopupOpen] = useState(false);
  const { date } = useSelector((state) => state.date);
  const { comparedate } = useSelector((state) => state.date);
  // const { isCompareFetching } = useSelector((state) => state.compareTable);
  const dispatch = useDispatch();
  let { isFetching: isCustomizeColumnsFetching } = useSelector(
    (state) => state.customizeColumns
  );

  const formatDate = (date) => {
    return date ? date.toDateString().slice(4) : "";
  };

  const setCurrentDayRange = () => {
    const today = new Date();
    const selected = [formatDate(today), formatDate(today)];
    setSelectedDates(selected);
  };

  // I have added this line
  const setCurrentCompareDayRange = () => {
    const today = new Date();
    const selected = [formatDate(today), formatDate(today)];
    setSelectedCompareDates(selected);
  };

  useEffect(() => {
    setCurrentDayRange();
  }, []);

  useEffect(() => {
    const traffic = document.querySelector(".sc-eTNRI lnOUep");
  }, []);

  // useEffect(() => {
  //   setCurrentCompareDayRange();
  // }, []);

  const openPopup = () => {
    setPopupOpen(true);
  };

  const closePopup = () => {
    setPopupOpen(false);
  };

  const updateSelectedDates = (dates) => {
    setSelectedDates(dates);
    closePopup();
  };

  const updateSelectedCompareDates = (dates) => {
    // console.log(dates);
    setSelectedCompareDates(dates);
    closePopup();
  };

  const cancelSelectedDates = () => {
    setSelectedDates([]);
  };

  const handleTrafficChange = (event) => {
    const selectedOption = event.target.value;
    console.log(selectedOption);
    dispatch(setTrafficSource(selectedOption));
  };

  const handleSelectChange = (event) => {
    const selectedOption = event.target.value;
    dispatch(setAttribute(selectedOption));
  };

  return (
    <>
      <CustomizeColumnPopup />
      {
        // isCustomizeColumnsFetching ? <LastReportLoader /> :
        <DataTable
          className="custom-data-table1"

          title={
            <CustomTitle
              //I added this
              selectedCompareDates={selectedCompareDates}
              date={date}
              //I added this
              updatedSelectedCompareDates={updateSelectedCompareDates}
              selectedDates={selectedDates}
              isPopupOpen={isPopupOpen}
              openPopup={openPopup}
              closePopup={closePopup}
              updateSelectedDates={updateSelectedDates}
              cancelSelectedDates={cancelSelectedDates}
              setDate={setDate}
              tableDataa={tableDataa}
              tableDataComparee={tableDataComparee}
              tableDataFetching={tableDataFetching}
              isFetchingTablee={isFetchingTablee}
              //I added this
              setSelectedCompareDates={setSelectedCompareDates}
              comparedate={comparedate}
            />
          }
          columns={columns1(columnConfigs || [], tableDataFetching)}
          // data={tableDataFetching || isFetchingTablee ? [] : data1}
          data={data1 ? data1 : []}
          pointerOnHover
          responsive
          subHeader
          subHeaderComponent={
            <CustomSubHeaderComponent
              filterText={filterText}
              setFilterText={setFilterText}
              setFilteredData={setFilteredData}
              trafficSource={trafficSource}
              handleTrafficChange={handleTrafficChange}
              attribute={attribute}
              handleSelectChange={handleSelectChange}
              tableDataa={tableDataa}
              tableDataFetching={tableDataFetching}
              setSelectedAdList={setSelectedAdList}
              tableDataComparee={tableDataComparee}
            />
          }
          subHeaderAlign="left"
          subHeaderWrap
          customStyles={customStyles1}
          noDataComponent={
            (tableDataFetching || isFetchingTablee) && <LastReportLoader />
          }
        />
      }
    </>
  );
};

export default LastReport;
