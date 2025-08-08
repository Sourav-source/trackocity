import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import "./styles.css"; // Import CSS for additional styling
import { useDispatch, useSelector } from "react-redux";
import { px } from "framer-motion";
import testImg from "../../assets/fb-ads.jpg";
import { toastSetter } from "../../components/ToastContainer";
import { setCreativeState } from "../../redux/reducers/creativeTableDataSlice";
import { creativeTableData } from "../../redux/reducers/creativeTableDataSlice";
import { useNavigate } from "react-router-dom";

const AdTable = ({ setCreativeInsightData, setCreativeCards }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { creativesClick } = useSelector((state) => state.creativeTableData);

  useEffect(() => {
    dispatch(
      creativeTableData({ startdate: "2024-08-22", enddate: "2024-08-27" })
    );
  }, [dispatch]);

  const { tableData } = useSelector((state) => state.creativeTableData);

  // console.log('table data', tableData?.creative)
  const data = tableData?.creative?.map((data) => {
    let {
      creativeid,
      creativename,
      revenue,
      spend,
      orders,
      click,
      roas,
      cpa,
      ctr,
      cr,
      cpm,
      cpc,
      aov,
      engage_rate,
      hookrate,
      holdrate,
      completion_rate,
      thumbnail,
      adcount,
      creation_at,
      impression,
      engagement,
      vv3s,
      sec30,
      thruplay,
    } = data;

    return {
      id: creativeid,
      creative: creativename,
      revenue,
      spend,
      click,
      roas,
      cpa,
      cpm,
      cpc,
      ctr,
      cr,
      aov,
      engage_rate,
      hookrate,
      holdrate,
      completion_rate,
      orders,
      thumbnail,
      adcount,
      creation_at,
      impression,
      engagement,
      vv3s,
      sec30,
      thruplay,
    };
  });

  const netResultValues = {
    id: "netResultValues",
    creative: "Net Result",
    revenue: tableData?.revenue,
    spend: tableData?.spend,
    click: tableData?.click,
    roas: tableData?.roas,
    cpa: tableData?.cpa,
    cpm: tableData?.cpm,
    cpc: tableData?.cpc,
    ctr: tableData?.ctr,
    cr: tableData?.cr,
    aov: tableData?.aov,
    engage_rate: tableData?.engage_rate,
    hookrate: tableData?.hookrate,
    completion_rate: tableData?.completion_rate,
    orders: tableData?.order,
  };

  // let finalData = data && [...data, netResultValues]

  const customStyles = {
    headRow: {
      style: {
        color: "white",
      },
    },
    headCells: {
      style: {
        background: "rgba(180, 180, 180, 0.2)",
        color: "white",
        fontWeight: "bold", // Optional: Make the header text bold
        color: "#FFF",
        fontFamily: "Montserrat",
        fontSize: "15px",
        fontStyle: "normal",
        fontWeight: "500",
        lineHeight: "normal",
      },
    },
    cells: {
      style: {
        backgroundColor: "#1B1C1E",
        color: "white",
        fontFamily: "Montserrat",
      },
    },
    pagination: {
      style: {
        backgroundColor: "#1B1C1E",
        color: "white",
      },
    },
  };

  const [selectedRows, setSelectedRows] = useState(
    JSON.parse(localStorage.getItem("selectedRows"))
      ? JSON.parse(localStorage.getItem("selectedRows"))
      : []
  );

  useEffect(() => {
    localStorage.setItem(
      "selectedRows",
      JSON.stringify(selectedRows ? selectedRows : [])
    );
  }, [selectedRows]);

  const handleClick = (row) => {
    dispatch(setCreativeState(true));
    setCreativeInsightData(row);
  };

  const handleSelectAll = () => {
    if (selectedRows.length > 0) {
      setSelectedRows([]);
      return;
    }
    let selectAllRow = data
      .filter((item, index) => index < 8 && item)
      .map((item) => item.id);
    setSelectedRows(selectAllRow);
  };

  const handleChange = (rowid) => {
    if (selectedRows.includes(rowid)) {
      setSelectedRows((rowIds) => rowIds.filter((id) => id !== rowid));
      return;
    }
    if (selectedRows?.length >= 8) {
      toastSetter("error", "You can only select up to 8 rows");
      return;
    } else {
      setSelectedRows((prevIds) => [...prevIds, rowid]);
    }
  };

  let columns = [
    {
      name: (
        <input
          type="checkbox"
          className="head-checkbox custom-checkbox"
          checked={selectedRows.length > 0}
          onChange={handleSelectAll}
        />
      ),
      cell: (row) =>
        row.selectable !== false && (
          <input
            className="custom-checkbox"
            type="checkbox"
            checked={selectedRows.includes(row.id)}
            onChange={() => handleChange(row.id)}
          />
        ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
    {
      name: (
        <p style={{ border: "none" }}>{selectedRows.length} ads selected</p>
      ),
      selector: (row) => {
        return (
          <div
            className="first-col-content"
            style={{ outline: "none", display: "flex", maxWidth: "285px" }}
          >
            {
              row.creative !== "Net Result" && (
                <img
                  src={row.thumbnail}
                  style={{
                    width: "2rem",
                    height: "2rem",
                    marginRight: "0.6rem",
                  }}
                  alt="thumbnail"
                />
              )
              // <img src={testImg} style={{ width: '2rem', height: '2rem', marginRight: '0.6rem' }} alt="thumbnail" />
            }

            <div>
              <p
                style={{
                  marginLeft: row.creative === "Net Result" && "2rem",
                  fontSize: "15px",
                  fontStyle: "normal",
                  fontWeight: row.creative === "Net Result" ? "600" : "500",
                  fontFamily: "Montserrat",
                }}
              >
                {row.creative}
              </p>
              {row.creative !== "Net Result" && (
                <div
                  style={{
                    display: "flex",
                    fontSize: "12px",
                    fontStyle: "normal",
                    fontWeight: "400",
                  }}
                >
                  <span>{row.adcount} ads &nbsp;</span>
                  <div className="table-cell-content">
                    |
                    <span
                      style={{ color: "#D5D900", fontSize: "12px" }}
                      onClick={() => navigate("/ad-breakdown")}
                    >
                      {" "}
                      &nbsp;Ad breakdown |&nbsp;
                    </span>
                    <span
                      style={{
                        color: "#D5D900",
                        fontSize: "12px",
                        border: "none",
                      }}
                      onClick={() => handleClick(row)}
                    >
                      Creative insights
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      },
      style: {
        outline: "none",
      },
    },
    {
      name: <p style={{ border: "none" }}>Revenue</p>,
      selector: (row) => row.revenue,
      style: {
        borderLeft: "none",
      },
    },
    {
      name: <p style={{ border: "none" }}>Spend</p>,
      selector: (row) => row.spend,
    },
    {
      name: <p style={{ border: "none" }}>Sales</p>,
      selector: (row) => row.orders,
    },
    {
      name: <p style={{ border: "none" }}>Click</p>,
      selector: (row) => row.click,
    },
    {
      name: <p style={{ border: "none" }}>ROAS</p>,
      selector: (row) => row.roas,
    },
    {
      name: <p style={{ border: "none" }}>CPA</p>,
      selector: (row) => row.cpa,
    },
    {
      name: <p style={{ border: "none" }}>CPM</p>,
      selector: (row) => row.cpm,
    },
    {
      name: <p style={{ border: "none" }}>CPC</p>,
      selector: (row) => row.cpc,
    },
    {
      name: <p style={{ border: "none" }}>CTR</p>,
      selector: (row) => row.ctr,
    },
    {
      name: <p style={{ border: "none" }}>CR</p>,
      selector: (row) => row.cr,
    },
    {
      name: <p style={{ border: "none" }}>AOV</p>,
      selector: (row) => row.aov,
    },
    {
      name: <p style={{ border: "none" }}>Engage rate</p>,
      selector: (row) => row.engage_rate,
    },
    {
      name: <p style={{ border: "none" }}>Hookrate</p>,
      selector: (row) => row.hookrate,
    },
    {
      name: <p style={{ border: "none" }}>Complete rate</p>,
      selector: (row) => row.completion_rate,
    },
  ];

  //  =============================
  // custom last row for table
  // =====================
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleRowsPerPageChange = (newRowsPerPage) => {
    setRowsPerPage(newRowsPerPage);
  };

  // const injectCustomRow = (pageData) => {
  //   if (pageData.length > 0) {
  //     return [...pageData, netResultValues];
  //   }
  //   return pageData;
  // };
  const injectCustomRow = (pageData) => {
    if (pageData?.length > 0) {
      return [...pageData, { ...netResultValues, selectable: false }];
    }
    return pageData;
  };

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  const pageData = data?.slice(startIndex, endIndex);

  const paginatedData = injectCustomRow(pageData);

  // =============================
  // custom last row ends here
  // =====================

  useEffect(() => {
    // Create a filter function to match IDs
    const creativeCardsArray =
      data &&
      data.length > 0 &&
      data.filter((item) => selectedRows.includes(item.id));
    setCreativeCards(creativeCardsArray);
  }, [tableData, selectedRows]);

  return (
    <div
      style={{
        borderRadius: "6px",
        background: "#1B1C1E",
        width: "100%",
        margin: "auto",
        padding: "20px 20px 0 20px",
      }}
    >
      {/* <DataTable
        columns={columns}
        data={finalData}
        customStyles={customStyles}
        // selectableRows
        pagination
        className="custom-table"
      /> */}
      <DataTable
        columns={columns}
        data={paginatedData} // Updated to use paginatedData
        customStyles={customStyles}
        pagination
        paginationServer // Added for server-side pagination
        paginationTotalRows={data?.length}
        onChangePage={handlePageChange} // Handles page change
        onChangeRowsPerPage={handleRowsPerPageChange} // Handles rows per page change
        paginationComponentOptions={{
          noRowsPerPage: true,
          selectAllRowsItem: false,
        }}
      />
    </div>
  );
};

export default AdTable;
