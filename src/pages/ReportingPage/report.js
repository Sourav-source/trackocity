import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom"; // Add this import
import { MdArrowDropUp } from "react-icons/md";
import DataTable from "react-data-table-component";
import { MdArrowDropDown } from "react-icons/md";
import { Popup, ReportDetailsLoader } from "../../components";
import {
  transformToInternationalNumber,
  truncateString,
  formatNumber,
} from "../../utils";
import SalesPopup from "./SalesPopup";
import zIndex from "@mui/material/styles/zIndex";
import { color } from "framer-motion";
import UserJourney from "./UserJourney";
import { useSelector } from "react-redux";

// let customToggle;

// Select the element by its data-column-id attribute
const columnElement = document.querySelector('[data-column-id="1"]');
console.log(columnElement);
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

// changesmade

// ExpandableSubComponent
const ExpandableSubComponent = React.memo(({ row, openPopup }) => {
  const columns = useMemo(
    () => [
      {
        name: "AD NAME",
        selector: (row) => row.ad_name,
        sortable: true,
        cell: (row) => (
          <span title={row.ad_name}>{truncateString(row.ad_name, 30)}</span>
        ),
        sortFunction: (a, b) => a.ad_name.localeCompare(b.ad_name),
        minWidth: "330px", // Increase the width here
        style: {
          position: "sticky !important",
          left: "0px",
          zIndex: 1,
        },
        headerStyle: {
          position: "sticky ",
          top: 0,
          zIndex: 1,
        },
      },
      {
        name: "SPEND",
        selector: (row) => row.spend,
        sortable: true,
        cell: (row) => <span title={row.spend}>{row.spend}</span>,
        sortFunction: (a, b) => {
          const A = parseFloat(a.spend.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.spend.replace(/[^0-9.-]+/g, ""));
          return A - B;
        },
      },

      {
        name: "REVENUE",
        selector: (row) => row.revenue,
        sortable: true,
        cell: (row) => <span title={row.revenue}>{row.revenue}</span>,
        sortFunction: (a, b) => {
          const A = parseFloat(a.revenue.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.revenue.replace(/[^0-9.-]+/g, ""));
          return A - B;
        },
      },

      {
        name: "PROFIT",
        selector: (row) => row.profit,
        sortable: true,
        cell: (row) => <span title={row.profit}>{row.profit}</span>,
        sortFunction: (a, b) => {
          const A = parseFloat(a.profit.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.profit.replace(/[^0-9.-]+/g, ""));
          return A - B;
        },
      },
      {
        name: "SALES",
        selector: (row) => row.sales,
        sortable: true,
        cell: (row) => (
          <span
            title={row.sales}
            onClick={() => row.sales > (0 || "0") && openPopup(row.id)}
            className={
              row.sales > (0 || "0") ? "sales-row" : "sales-row-disabled"
            }
          >
            {row.sales}
          </span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.sales.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.sales.replace(/[^0-9.-]+/g, ""));
          return A - B;
        },
      },
      {
        name: "ROAS",
        selector: (row) => row.roas,
        sortable: true,
        cell: (row) => (
          <span title={row.roas}>{row.roas == -1 ? "n/a" : row.roas}</span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.roas.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.roas.replace(/[^0-9.-]+/g, ""));

          // Handle Infinity values
          if (!isFinite(A)) return 1;
          if (!isFinite(B)) return -1;

          return A - B;
        },
      },
      {
        name: "CPA",
        selector: (row) => row.cpa,
        sortable: true,
        cell: (row) => (
          <span title={row.cpa}>{row.cpa == -1 ? "n/a" : row.cpa}</span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.cpa.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.cpa.replace(/[^0-9.-]+/g, ""));

          // Handle Infinity values
          if (!isFinite(A)) return 1;
          if (!isFinite(B)) return -1;

          return A - B;
        },
      },
      {
        name: "CPM",
        selector: (row) => row.cpm,
        sortable: true,
        cell: (row) => (
          <span title={row.cpm}>{row.cpm == -1 ? "n/a" : row.cpm}</span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.cpm.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.cpm.replace(/[^0-9.-]+/g, ""));

          // Handle Infinity values
          if (!isFinite(A)) return 1;
          if (!isFinite(B)) return -1;

          return A - B;
        },
      },
      {
        name: "CPC",
        selector: (row) => row.cpc,
        sortable: true,
        cell: (row) => (
          <span title={row.cpa}>
            <span title={row.cpa}>{row.cpc == -1 ? "n/a" : row.cpc}</span>
          </span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.cpc.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.cpc.replace(/[^0-9.-]+/g, ""));

          // Handle Infinity values
          if (!isFinite(A)) return 1;
          if (!isFinite(B)) return -1;

          return A - B;
        },
      },
      {
        name: "CTR %",
        selector: (row) => row.ctr,
        sortable: true,
        cell: (row) => (
          <span title={row.ctr}>{row.ctr == -1 ? "n/a" : row.ctr}</span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.ctr.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.ctr.replace(/[^0-9.-]+/g, ""));

          // Handle Infinity values
          if (!isFinite(A)) return 1;
          if (!isFinite(B)) return -1;

          return A - B;
        },
      },
      {
        name: "CR %",
        selector: (row) => row.cr,
        sortable: true,
        cell: (row) => (
          <span title={row.cr}>{row.cr == -1 ? "n/a" : row.cr}</span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.cr.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.cr.replace(/[^0-9.-]+/g, ""));

          // Handle Infinity values
          if (!isFinite(A)) return 1;
          if (!isFinite(B)) return -1;

          return A - B;
        },
      },
      /*{
          name: "nSales",
          selector: (row) => row.nsales,
          sortable: true,
          cell: (row) => <span title={row.nsales}>{row.nsales}</span>,
          sortFunction: (a, b) => {
            const A = parseFloat(a.nsales.replace(/[^0-9.-]+/g, ""));
            const B = parseFloat(b.nsales.replace(/[^0-9.-]+/g, ""));
            return A - B;
          },
        },
        {
          name: "nRevenue",
          selector: (row) => row.nrev,
          sortable: true,
          cell: (row) => <span title={row.nrev}>{row.nrev}</span>,
          sortFunction: (a, b) => {
            const A = parseFloat(a.nrev.replace(/[^0-9.-]+/g, ""));
            const B = parseFloat(b.nrev.replace(/[^0-9.-]+/g, ""));
            return A - B;
          },
        },
        {
          name: "nSpend",
          selector: (row) => row.nspend,
          sortable: true,
          cell: (row) => <span title={row.spend}>{row.nspend}</span>,
          sortFunction: (a, b) => {
            const A = parseFloat(a.nspend.replace(/[^0-9.-]+/g, ""));
            const B = parseFloat(b.nspend.replace(/[^0-9.-]+/g, ""));
            return A - B;
          },
        },
    
        {
          name: "nROAS",
          selector: (row) => row.nroas,
          sortable: true,
          cell: (row) => (
            <span title={row.nroas}>{row.nroas == -1 ? "n/a" : row.nroas}</span>
          ),
          sortFunction: (a, b) => {
            const A = parseFloat(a.nroas.replace(/[^0-9.-]+/g, ""));
            const B = parseFloat(b.nroas.replace(/[^0-9.-]+/g, ""));
    
            // Handle Infinity values
            if (!isFinite(A)) return 1;
            if (!isFinite(B)) return -1;
            return A - B;
          },
        },
        {
          name: "nCPA",
          selector: (row) => row.ncpa,
          sortable: true,
          cell: (row) => (
            <span title={row.ncpa}>
              <span title={row.ncpa}>{row.ncpa == -1 ? "n/a" : row.ncpa}</span>
            </span>
          ),
          sortFunction: (a, b) => {
            const A = parseFloat(a.ncpa.replace(/[^0-9.-]+/g, ""));
            const B = parseFloat(b.ncpa.replace(/[^0-9.-]+/g, ""));
    
            // Handle Infinity values
            if (!isFinite(A)) return 1;
            if (!isFinite(B)) return -1;
    
            return A - B;
          },
        },*/
    ],
    [openPopup]
  );

  const mappedData = useMemo(
    () =>
      row &&
      row.map((item) => {
        // Perform calculations and data mapping
        // Calculate CPC
        let cpc =
          item?.clicks !== 0 ? formatNumber(item.spend / item?.clicks) : -1;

        if (!isFinite(cpc)) {
          cpc = -1;
        }

        // Calculate CPA
        let cpa = item.sales !== 0 ? formatNumber(item.spend / item.sales) : -1;

        if (!isFinite(cpa)) {
          cpa = -1;
        }

        let cr =
          item.clicks !== 0
            ? formatNumber((item.sales * 100) / item.clicks)
            : -1;
        let roas =
          item.spend !== 0 ? formatNumber(item.revenue / item.spend) : -1;

        let cpm =
          item.impression !== 0
            ? formatNumber((item.spend * 1000) / item.impression)
            : -1;

        if (!isFinite(cpm)) {
          cpm = -1;
        }
        let ctr =
          item.impression !== 0
            ? formatNumber((item.clicks * 100) / item.impression)
            : -1;

        if (!isFinite(ctr)) {
          ctr = -1;
        }

        return {
          id: item.ad_id,
          ad_name: item.ad_name,
          spend: transformToInternationalNumber(formatNumber(item.spend)),
          revenue: transformToInternationalNumber(formatNumber(item.revenue)),
          profit: transformToInternationalNumber(
            formatNumber(item.revenue - item.spend)
          ),
          sales: transformToInternationalNumber(formatNumber(item.sales)),
          roas: transformToInternationalNumber(formatNumber(roas)),
          cpa: transformToInternationalNumber(formatNumber(cpa)),
          cpm: transformToInternationalNumber(formatNumber(cpm)),
          cpc: transformToInternationalNumber(formatNumber(cpc)),
          ctr: transformToInternationalNumber(formatNumber(ctr)),
          cr: transformToInternationalNumber(formatNumber(cr)),
        };
      }),
    [row]
  );

  return (
    <>
      <DataTable
        className="custom-data-table2 sub-child-table"
        noHeader
        columns={columns}
        data={mappedData}
        pointerOnHover
        striped
        responsive
        customStyles={customStyles3}
        persistTableHead
      />
    </>
  );
});

// ExpandableComponent
const ExpandableComponent = React.memo(
  ({ row, selectedAdList, openPopup, expandedRows, handleRowExpand }) => {
    const columns = useMemo(
      () => [
        {
          name: "AD SET NAME",
          selector: (row) => row.ad_set_name,
          sortable: true,
          cell: (row) => (
            <span title={row.ad_set_name}>
              {truncateString(row.ad_set_name, 30)}
            </span>
          ),
          sortFunction: (a, b) => a.ad_set_name.localeCompare(b.ad_set_name),
          minWidth: "284px", // Increase the width here
          style: {
            position: "sticky !important",
            left: "48px",
            zIndex: 5,
          },
          headerStyle: {
            position: "sticky !important",
            top: 0,
            zIndex: "5",
            backgroundColor: "#27292D",
            color: "#DBFF00",
          },
        },
        // ... other columns
        {
          name: "SPEND",
          selector: (row) => row.spend,
          sortable: true,
          cell: (row) => <span title={row.spend}>{row.spend}</span>,
          sortFunction: (a, b) => {
            const A = parseFloat(a.spend.replace(/[^0-9.-]+/g, ""));
            const B = parseFloat(b.spend.replace(/[^0-9.-]+/g, ""));
            return A - B;
          },
        },
        // ... other columns
        {
          name: "SALES",
          selector: (row) => row.sales,
          sortable: true,
          cell: (row) => (
            <span
              title={row.sales}
              onClick={(e) => {
                e.stopPropagation(); // Prevent event from bubbling
                row.sales > 0 && openPopup(row.id);
              }}
              className={row.sales > 0 ? "sales-row" : "sales-row-disabled"}
            >
              {row.sales}
            </span>
          ),
          sortFunction: (a, b) => {
            const A = parseFloat(a.sales.replace(/[^0-9.-]+/g, ""));
            const B = parseFloat(b.sales.replace(/[^0-9.-]+/g, ""));
            return A - B;
          },
        },
        // ... other columns
      ],
      [openPopup]
    );

    const mappedData = useMemo(() => {
      if (row) {
        return row.map((item) => {
          // Perform calculations and data mapping
          let cpc =
            item?.clicks !== 0 ? formatNumber(item.spend / item?.clicks) : -1;

          if (!isFinite(cpc)) {
            cpc = -1;
          }

          let cpa =
            item.sales !== 0 ? formatNumber(item.spend / item.sales) : -1;

          if (!isFinite(cpa)) {
            cpa = -1;
          }

          let ctr =
            item.clicks !== 0
              ? formatNumber((item.clicks * 100) / item.impression)
              : -1;

          let roas =
            item.spend !== 0 ? formatNumber(item.revenue / item.spend) : -1;

          let cr =
            item.clicks !== 0
              ? formatNumber((item.sales * 100) / item.clicks)
              : -1;

          return {
            id: item.ad_set_id,
            ad_set_name: item.ad_set_name,
            spend: transformToInternationalNumber(formatNumber(item.spend)),
            revenue: transformToInternationalNumber(formatNumber(item.revenue)),
            profit: transformToInternationalNumber(
              formatNumber(item.revenue - item.spend)
            ),
            sales: transformToInternationalNumber(formatNumber(item.sales)),
            roas: transformToInternationalNumber(formatNumber(roas)),
            cpa: transformToInternationalNumber(formatNumber(cpa)),
            ads: item.ads,
            cpm: transformToInternationalNumber(
              formatNumber((item.spend * 1000) / item.impression)
            ),
            cpc: transformToInternationalNumber(formatNumber(cpc)),
            ctr: transformToInternationalNumber(formatNumber(ctr)),
            cr: transformToInternationalNumber(formatNumber(cr)),
          };
        });
      } else {
        return [];
      }
    }, [row]);

    return (
      <>
        <div className="small-box-one"></div>
        <DataTable
          className="custom-data-table2 child-table"
          noHeader
          columns={columns}
          data={mappedData}
          pointerOnHover
          striped
          responsive
          expandableRows
          expandableRowExpanded={(row) => expandedRows[row.id]}
          onRowExpandToggled={(expanded, row) => handleRowExpand(row)}
          expandableRowsComponent={React.memo((row) => (
            <ExpandableSubComponent
              row={row.data.ads}
              openPopup={openPopup}
              expandedRows={expandedRows}
              handleRowExpand={handleRowExpand}
            />
          ))}
          customStyles={customStyles2}
          expandableIcon={{
            collapsed: <MdArrowDropUp size={25} />,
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
          persistTableHead
        />
      </>
    );
  }
);

const ReportDetails = ({
  filterText,
  filteredData,
  table,
  trafficSource,
  selectedAdList,
}) => {
  const data = useSelector((state) => state.userJourney);

  const [isPopupOpen, setPopupOpen] = useState(false);
  const [isPopupOpentwo, setPopupOpentwo] = useState(false);
  const [currentadid, setCurrentadid] = useState(null);

  // Lifted expandedRows state
  const [expandedRows, setExpandedRows] = useState({});

  const openPopup = useCallback((value) => {
    setCurrentadid(value);
    setPopupOpen(true);
  }, []);

  const closePopup = () => {
    setCurrentadid(null);
    setPopupOpen(false);
  };

  const closePopupJorney = () => {
    setPopupOpentwo(false);
  };

  const handleRowExpand = useCallback((row) => {
    setExpandedRows((prev) => ({
      ...prev,
      [row.id]: !prev[row.id],
    }));
  }, []);

  const columns = useMemo(
    () => [
      {
        name: "CAMPAIGN NAME",
        selector: (row) => row.category,
        sortable: true,
        cell: (row) => (
          <div className="sticky-header-cell">
            <span className="sticky-column" title={row.category}>
              {truncateString(row.category, 30)}
            </span>
          </div>
        ),
        sortFunction: (a, b) => a.category.localeCompare(b.category),
        minWidth: "273px",
        style: {
          position: "sticky",
          top: "0px",
          left: "48px",
          zIndex: 1,
        },
        headerStyle: {
          position: "sticky",
          top: 0,
          zIndex: 1,
        },
      },
      // ... other columns
      {
        name: "SPEND",
        selector: (row) => row.spend,
        sortable: true,
        cell: (row) => <span title={row.spend}>{row.spend}</span>,
        sortFunction: (a, b) => {
          const A = parseFloat(a.spend.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.spend.replace(/[^0-9.-]+/g, ""));
          return A - B;
        },
      },
      // ... other columns
      {
        name: "SALES",
        selector: (row) => row.sales,
        sortable: true,
        cell: (row) => (
          <span
            title={row.sales}
            onClick={(e) => {
              e.stopPropagation(); // Prevent event from bubbling
              if (row.sales > 0) openPopup(row.id);
            }}
            className={row.sales > 0 ? "sales-row" : "sales-row-disabled"}
          >
            {row.sales}
          </span>
        ),
        sortFunction: (a, b) => {
          const A = parseFloat(a.sales.replace(/[^0-9.-]+/g, ""));
          const B = parseFloat(b.sales.replace(/[^0-9.-]+/g, ""));
          return A - B;
        },
      },
      // ... other columns
    ],
    [openPopup]
  );

  const mappedData = useMemo(() => {
    if (filteredData && filteredData.campaign) {
      return filteredData.campaign.map((item) => {
        // Perform calculations and data mapping
        let cpc =
          item.clicks !== 0 ? formatNumber(item.spend / item.clicks) : -1;

        if (!isFinite(cpc) || isNaN(cpc)) {
          cpc = -1;
        }

        let cpa = item.sales !== 0 ? formatNumber(item.spend / item.sales) : -1;

        if (!isFinite(cpa) || isNaN(cpa)) {
          cpa = -1;
        }

        let roas =
          item.spend !== 0 ? formatNumber(item.revenue / item.spend) : -1;

        let cr =
          item.clicks !== 0
            ? formatNumber((item.sales * 100) / item.clicks)
            : -1;
        let ctr =
          item.clicks !== 0
            ? formatNumber((item.clicks * 100) / item.impression)
            : -1;
        if (!isFinite(ctr) || isNaN(ctr)) ctr = -1;
        return {
          id: item.campaign_id,
          category: item.campaign_name,
          spend: transformToInternationalNumber(formatNumber(item.spend)),
          revenue: transformToInternationalNumber(formatNumber(item.revenue)),
          profit: transformToInternationalNumber(
            formatNumber(item.revenue - item.spend)
          ),
          sales: transformToInternationalNumber(formatNumber(item.sales)),
          roas: transformToInternationalNumber(formatNumber(roas)),
          cpa: transformToInternationalNumber(formatNumber(cpa)),
          ad_sets: item.ad_sets,
          cpm: transformToInternationalNumber(
            formatNumber((item.spend * 1000) / item.impression)
          ),
          cpc: transformToInternationalNumber(formatNumber(cpc)),
          ctr: transformToInternationalNumber(formatNumber(ctr)),
          cr: transformToInternationalNumber(formatNumber(cr)),
        };
      });
    } else {
      return [];
    }
  }, [filteredData]);

  const { tableData, isError, error, isFetching } = table;

  return (
    <>
      <div className="small-box-cont">
        <DataTable
          className="custom-data-table2"
          noHeader
          columns={columns}
          data={mappedData}
          pointerOnHover
          striped
          responsive
          pagination
          expandableRows
          expandableRowExpanded={(row) => expandedRows[row.id]}
          onRowExpandToggled={(expanded, row) => handleRowExpand(row)}
          expandableRowsComponent={React.memo((row) => (
            <ExpandableComponent
              row={row.data.ad_sets}
              selectedAdList={selectedAdList}
              openPopup={openPopup}
              expandedRows={expandedRows}
              handleRowExpand={handleRowExpand}
            />
          ))}
          customStyles={customStyles}
          expandableIcon={{
            collapsed: <MdArrowDropUp size={25} />,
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
          persistTableHead
          noDataComponent={
            isFetching && !isError ? (
              <ReportDetailsLoader />
            ) : (
              <div
                style={{
                  width: "100%",
                  margin: "0 auto",
                  backgroundColor: "#1b1c1e",
                  color: "#fff",
                  textAlign: "center",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}
              >
                {error}
              </div>
            )
          }
        />
      </div>
      {isPopupOpen && (
        <SalesPopup
          setPopupOpentwo={setPopupOpentwo}
          isPopupOpen={isPopupOpen}
          isPopupFn={setPopupOpen}
          closePopup={closePopup}
          adid={currentadid}
          trafficSource={trafficSource}
          fixedHeader
          fixedHeaderScrollHeight="300px"
          className="scrollable-container"
        />
      )}
      {data?.userdata?.length > 0 && (
        <UserJourney
          isOpen={isPopupOpentwo}
          closePopup={closePopupJorney}
          setPopupOpentwo={setPopupOpentwo}
          setPopupOpen={setPopupOpen}
        />
      )}
    </>
  );
};

export default ReportDetails;
