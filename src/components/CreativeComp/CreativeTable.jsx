import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import DataTable from "react-data-table-component";
import "./styles.css";
import { useDispatch, useSelector } from "react-redux";
import { px } from "framer-motion";
import { toastSetter } from "../../components/ToastContainer";
import { setCreativeState } from "../../redux/reducers/creativeTableDataSlice";
import { useNavigate } from "react-router-dom";
import {
  setbreakdownIds,
  setbreakdownThumbnail,
} from "../../redux/reducers/breakdownSlice";
import { fallBackImg } from "../../assets";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { IoInformationCircleOutline } from "react-icons/io5";
import { transformToInternationalNumber } from "../../utils";
import CreativeSearch from "./CreativeSearch";
import useFilterDataCreative from "../../hooks/useFilterDataCreative";
import { useTableSort } from "../../hooks/useTableSortWithRef";
import CustomizeColumnsModal from "./CustomizeColumnsModal";
import {
  getCreativeColumns,
  updateCreativeCols,
} from "../../services/api/creativeTableApis";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const CreativeTable = ({
  creativeCards,
  setCreativeInsightData,
  setCreativeCards,
  tableData,
  isFetching,
  source,
  setFilterCreativeText,
  filterCreativeText,
  setShowOptions,
  showOptions,
  setCreativeAdType,
  creativeAdType,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filterType, setFilterType] = useState(() => {
    return localStorage.getItem("creative_filterType") || "all";
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedRows, setSelectedRows] = useState([]);

  const prevFilterParams = useRef({
    filterType: "",
    filterCreativeText: "",
    source: "",
  });
  const { filteredData } = useFilterDataCreative();

  // Memoize the filtered data
  const filteredCreativeData = useMemo(() => {
    return (
      filteredData(
        tableData?.creative || [],
        filterCreativeText,
        filterType,
        source
      ) || []
    );
  }, [tableData?.creative, filterCreativeText, filterType, source]);

  // Memoize the transformed data
  const data = useMemo(() => {
    return filteredCreativeData.map((obj) => ({
      id: obj?.thumbnail_id,
      creative: obj?.creativename,
      ...obj,
    }));
  }, [filteredCreativeData]);

  const { sortedData, handleSort, sortState } = useTableSort(
    data,
    "spend",
    "desc"
  );

  // Net result values
  const netResultValues = useMemo(
    () => ({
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
      sales: tableData?.sales,
      cpnv: tableData?.cpnv,
      leads: tableData?.leads,
      cpl: tableData?.cpl,
    }),
    [tableData]
  );

  // Get default selected rows (top 4 by spend)
  const getDefaultSelectedRows = useCallback((data) => {
    if (!Array.isArray(data) || data.length === 0) return [];
    return [...data]
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 4)
      .map((item) => item.id);
  }, []);

  // Effect to handle selection logic
  useEffect(() => {
    // Check if filter params have changed
    const filterParamsChanged =
      prevFilterParams.current.filterType !== filterType ||
      prevFilterParams.current.filterCreativeText !== filterCreativeText ||
      prevFilterParams.current.source !== source;

    // If filters have changed or it's initial load, reset to default selections
    if (filterParamsChanged || selectedRows.length === 0) {
      const defaultSelections = getDefaultSelectedRows(data);
      setSelectedRows(defaultSelections);

      // Update creative cards
      if (data.length > 0) {
        const matchedCards = data.filter((item) =>
          defaultSelections.includes(item.id)
        );
        setCreativeCards(matchedCards);
      }
    }

    // Save current filter params for next comparison
    prevFilterParams.current = {
      filterType,
      filterCreativeText,
      source,
    };
  }, [
    data,
    filterType,
    filterCreativeText,
    source,
    getDefaultSelectedRows,
    setCreativeCards,
  ]);

  // Effect to persist selected rows to localStorage
  useEffect(() => {
    localStorage.setItem("selectedRows", JSON.stringify(selectedRows));
  }, [selectedRows]);

  // Effect to update creative cards when selectedRows changes
  useEffect(() => {
    if (data.length > 0 && selectedRows.length > 0) {
      const matchedCards = data.filter((item) =>
        selectedRows.includes(item.id)
      );
      setCreativeCards(matchedCards);
    }
  }, [selectedRows, data, setCreativeCards]);

  const handleSelectChange = (e) => {
    setFilterType(e?.target?.value);
    localStorage.setItem("creative_filterType", e?.target?.value);
  };

  const handleClick = (row) => {
    dispatch(setCreativeState(true));
    setCreativeInsightData(row);
  };

  const handleSelectAll = () => {
    if (selectedRows.length > 0) {
      setSelectedRows([]);
      return;
    }
    const selectAllRow = data
      .filter((item, index) => {
        const startIndex = (currentPage - 1) * 10;
        const endIndex = startIndex + 8;
        return index >= startIndex && index < endIndex;
      })
      .map((item) => item.id);
    setSelectedRows(selectAllRow);
  };

  const handleChange = (rowid) => {
    if (selectedRows.includes(rowid)) {
      setSelectedRows((rowIds) => rowIds.filter((id) => id !== rowid));
      return;
    }
    if (selectedRows.length >= 8) {
      toastSetter("error", "You can only select a maximum of 8 rows.");
      return;
    } else {
      setSelectedRows((prevIds) => [...prevIds, rowid]);
    }
  };

  const handleBreakdown = (row) => {
    dispatch(setbreakdownIds(row.creativeid));
    dispatch(setbreakdownThumbnail(row.thumbnail));
    navigate(`/ad-breakdown`);
  };

  const handleImageError = (event) => {
    event.target.src = fallBackImg;
  };

  const creativeNameHandler = (creativeName) =>
    creativeName?.length > 38
      ? creativeName.slice(0, 38) + "...."
      : creativeName;

  const roundupValues = (value) => {
    if (typeof value !== "number" || isNaN(value)) return 0;
    if (value === 0) return 0;
    return value < 100 ? Number(value.toFixed(2)) : Math.round(value);
  };

  // Table columns configuration
  const columns = [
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
      name: `${selectedRows.length} ads selected`,
      selector: (row) => {
        return (
          <div
            className="first-col-content"
            style={{ outline: "none", display: "flex" }}
          >
            {row.creative !== "Net Result" && (
              <img
                src={row.thumbnail}
                style={{ width: "2rem", height: "2rem", marginRight: "0.6rem" }}
                alt=""
                onError={handleImageError}
              />
            )}
            <div>
              <p
                className="table-cols-headings"
                style={{
                  marginLeft: row.creative === "Net Result" && "2rem",
                  fontWeight: row.creative === "Net Result" ? "500" : "400",
                }}
              >
                {creativeNameHandler(row.creativename)}
              </p>
              {row.creative !== "Net Result" && (
                <div className="table-cols-heading-options">
                  {source === "facebook" && (
                    <span>{row?.adcount} ads &nbsp;</span>
                  )}
                  <div className="table-cell-content">
                    {source === "facebook" && (
                      <>
                        |{" "}
                        <span onClick={() => handleBreakdown(row)}>
                          Ad breakdown{" "}
                        </span>
                        |{" "}
                      </>
                    )}{" "}
                    <span onClick={() => handleClick(row)}>
                      Creative insights
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      },
      columnName: "creative",
      sortable: true,
    },
    {
      name: <p>Revenue</p>,
      selector: (row) => Math.round(row?.revenue),
      sortable: true,
      columnName: "revenue",
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Math.round(row?.revenue))}
        </span>
      ),
      style: {
        borderLeft: "none",
      },
    },
    {
      name: <p>Spend</p>,
      selector: (row) => Math.round(row.spend),
      columnName: "spend",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Math.round(row?.spend))}
        </span>
      ),
    },
    {
      name: <p>{source === "youtube" ? "Reported sales" : "Sales"}</p>,
      selector: (row) => row.sales,
      columnName: "sales",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Number(row?.sales))}
        </span>
      ),
    },
    {
      name: <p>Click</p>,
      selector: (row) => row.click,
      columnName: "click",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Number(row?.click))}
        </span>
      ),
    },
    {
      name: <p>ROAS</p>,
      selector: (row) => row.roas,
      columnName: "roas",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Number(row?.roas))}
        </span>
      ),
    },
    {
      name: <p>CPA</p>,
      selector: (row) => row.cpa,
      columnName: "cpa",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(roundupValues(row?.cpa))}
        </span>
      ),
    },
    {
      name: <p>CPM</p>,
      selector: (row) => row.cpm,
      columnName: "cpm",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Number(row?.cpm))}
        </span>
      ),
    },
    {
      name: <p>CPC</p>,
      selector: (row) => row.cpc,
      columnName: "cpc",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Number(row?.cpc))}
        </span>
      ),
    },
    {
      name: <p>CTR %</p>,
      selector: (row) => row.ctr,
      columnName: "ctr",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Number(row?.ctr))}
        </span>
      ),
    },
    {
      name: <p>CR %</p>,
      selector: (row) => row.cr,
      columnName: "cr",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(Number(row?.cr))}
        </span>
      ),
    },
    {
      name: <p>AOV</p>,
      selector: (row) => row.aov,
      columnName: "aov",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {transformToInternationalNumber(roundupValues(row?.aov))}
        </span>
      ),
    },
    {
      name: (
        <div style={{ display: "flex" }} className="react-table-head-col">
          <p style={{}}>Engage rate %</p>
          <span
            data-tooltip-id="rate-tooltip"
            data-tooltip-content="Engage Rate = Engagement / Impression"
            style={{ marginLeft: "5px" }}
          >
            <IoInformationCircleOutline size={15} />
          </span>
        </div>
      ),
      selector: (row) => row.engage_rate,
      columnName: "engage_rate",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {row?.engage_rate &&
            transformToInternationalNumber(Number(row?.engage_rate))}
        </span>
      ),
    },
    {
      name: (
        <div style={{ display: "flex" }} className="react-table-head-col">
          <p style={{}}>Hook rate %</p>
          <span
            data-tooltip-id="rate-tooltip"
            data-tooltip-content="Hook Rate = vv3s / Impression"
            style={{ marginLeft: "5px" }}
          >
            <IoInformationCircleOutline size={15} />
          </span>
        </div>
      ),
      selector: (row) => row.hookrate,
      cell: (row) =>
        row?.hookrate && transformToInternationalNumber(Number(row?.hookrate)),

      columnName: "hookrate",
      sortable: true,
    },
    {
      name: (
        <div style={{ display: "flex" }} className="react-table-head-col">
          <p style={{}}>Complete rate%</p>
          <span
            data-tooltip-id="rate-tooltip"
            data-tooltip-content="Completion Rate = Complete video / vv3s"
            style={{ marginLeft: "5px" }}
          >
            <IoInformationCircleOutline size={15} />
          </span>
        </div>
      ),
      selector: (row) => row.completion_rate,
      cell: (row) =>
        row?.completion_rate &&
        transformToInternationalNumber(Number(row?.completion_rate)),
      columnName: "completion_rate",
      sortable: true,
    },
    {
      name: (
        <div style={{ display: "flex" }} className="react-table-head-col">
          <p style={{}}>CPNV</p>
          <span
            data-tooltip-id="rate-tooltip"
            data-tooltip-content="CPNV = Spend / Engagement"
            style={{ marginLeft: "5px" }}
          >
            <IoInformationCircleOutline size={15} />
          </span>
        </div>
      ),
      selector: (row) => row.cpnv,
      columnName: "cpnv",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {row?.cpnv === "n/a"
            ? "n/a"
            : transformToInternationalNumber(Number(row?.cpnv))}
        </span>
      ),
    },
    {
      name: <p style={{}}>Leads</p>,
      selector: (row) => row.leads,
      columnName: "leads",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {row?.leads === "n/a"
            ? "n/a"
            : transformToInternationalNumber(Number(row?.leads))}
        </span>
      ),
    },
    {
      name: <p style={{}}>CPL</p>,
      selector: (row) => row.cpl,
      columnName: "cpl",
      sortable: true,
      cell: (row, index) => (
        <span
          style={{
            fontWeight: index === paginatedData?.length - 1 ? "bold" : "normal",
          }}
        >
          {row?.cpl === "n/a"
            ? "n/a"
            : transformToInternationalNumber(Number(row?.cpl))}
        </span>
      ),
    },
  ];

  // Handle pagination
  const handlePageChange = (page) => setCurrentPage(page);
  const handleRowsPerPageChange = (newRowsPerPage) =>
    setRowsPerPage(newRowsPerPage);

  // Inject net result row
  const injectCustomRow = (pageData) => {
    if (pageData.length > 0) {
      return [
        ...pageData,
        { ...netResultValues, selectable: false, sortable: false },
      ];
    }
    return pageData;
  };

  // Get paginated data
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const pageData = sortedData.slice(startIndex, endIndex);
  const paginatedData = injectCustomRow(pageData);

  // Custom styles for DataTable
  const customStyles = {
    headRow: { style: { color: "white" } },
    headCells: {
      style: {
        background: "rgba(180, 180, 180, 0.2)",
        color: "white",
        fontFamily: "Montserrat",
        fontSize: "14px",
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
    pagination: { style: { backgroundColor: "#1B1C1E", color: "white" } },
  };

  const allColumnDefs = [
    { id: "revenue", name: "Revenue", apiField: "Revenue" },
    { id: "spend", name: "Spend", apiField: "Spend" },
    {
      id: "sales",
      name: source === "youtube" ? "Reported sales" : "Sales",
      apiField: "Sales",
    },
    { id: "click", name: "Click", apiField: "Click" },
    { id: "roas", name: "ROAS", apiField: "ROAS" },
    { id: "cpa", name: "CPA", apiField: "CPA" },
    { id: "cpm", name: "CPM", apiField: "CPM" },
    { id: "cpc", name: "CPC", apiField: "CPC" },
    { id: "ctr", name: "CTR %", apiField: "CTR %" },
    { id: "cr", name: "CR %", apiField: "CR %" },
    { id: "aov", name: "AOV", apiField: "AOV" },
    { id: "engage_rate", name: "Engage rate %", apiField: "Engage rate %" },
    { id: "hookrate", name: "Hook rate %", apiField: "Hook rate %" },
    {
      id: "completion_rate",
      name: "Complete rate %",
      apiField: "Complete rate %",
    },
    { id: "cpnv", name: "CPNV", apiField: "CPNV" },
    { id: "leads", name: "Leads", apiField: "Leads" },
    { id: "cpl", name: "CPL", apiField: "CPL" },
  ];

  const queryClient = useQueryClient();

  // Fetch column configuration
  const {
    data: finalSavedColumns,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["creativeColumns"],
    queryFn: async () => {
      try {
        const res = await getCreativeColumns();
        const serverData = res?.data?.data;

        if (Array.isArray(serverData) && serverData.length > 0) {
          const apiMap = {};
          serverData.forEach((item) => {
            apiMap[item.field.toLowerCase().trim()] = {
              selected: true,
              seq: item.seq,
              originalField: item.field,
            };
          });

          const formatted = allColumnDefs.map((col) => {
            const match = apiMap[col.apiField.toLowerCase().trim()];
            return {
              ...col,
              selected: !!match,
              seq: match ? match.seq : 999,
            };
          });

          return formatted;
        } else {
          // Return fallback data
          const fallback = allColumnDefs.map((col) => ({
            ...col,
            selected: !["leads", "cpl"].includes(col.id),
            seq: 999,
          }));
          return fallback;
        }
      } catch (err) {
        console.error("API call failed:", err);
        // Return fallback data on error
        const fallback = allColumnDefs.map((col) => ({
          ...col,
          selected: !["leads", "cpl"].includes(col.id),
          seq: 999,
        }));
        return fallback;
      }
    },
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 15,
  });

  // Update column configuration mutation
  const updateColumnsMutation = useMutation({
    mutationFn: async (updatedColumns) => {
      const selectedColumns = updatedColumns.filter((col) => col.selected);
      const columnsToUpdate = selectedColumns.map((col, index) => ({
        field: col.apiField || col.name,
        seq: index + 1,
      }));

      await updateCreativeCols(columnsToUpdate);
      return updatedColumns;
    },
    onSuccess: (updatedColumns) => {
      // Update the cache with new data
      queryClient.setQueryData(["creativeColumns"], updatedColumns);
    },
    onError: (error) => {
      console.error("Error updating columns:", error);
    },
  });

  // Handle column configuration update from modal
  const handleUpdateColumns = async (updatedColumns) => {
    try {
      await updateColumnsMutation.mutateAsync(updatedColumns);
      return true; // Success
    } catch (error) {
      return false; // Failure
    }
  };

  const savedColumns = finalSavedColumns;

  // Reorder columns based on saved config
  const orderedColumns = savedColumns
    ? [
        // Keep first two columns fixed
        columns[0],
        columns[1],
        // Then add remaining columns in saved order
        ...savedColumns
          .filter((col) => col.selected)
          .sort((a, b) => a.seq - b.seq) // Sort by sequence
          .map((savedCol) =>
            columns.find((col) => col.columnName === savedCol.id)
          )
          .filter((col) => col), // Remove undefined
      ]
    : columns;

  // Apply YouTube-specific adjustments
  const youtubeColumns = useMemo(() => {
    if (source === "youtube") {
      const removeColumnForYoutube = ["revenue", "roas", "cr"];
      return orderedColumns.filter(
        (col) => !removeColumnForYoutube.includes(col?.columnName)
      );
    }
    return orderedColumns;
  }, [orderedColumns, source, finalSavedColumns]);

  return (
    <>
      <Tooltip id="rate-tooltip" place="top" className="tooltip" />
      <div
        className="creative-data-table"
        style={{
          borderRadius: "6px",
          background: "#1B1C1E",
          width: "100%",
          margin: "auto",
          padding: "20px 20px 0 20px",
        }}
      >
        <div className="creative-header">
          <CreativeSearch
            handleSelectChange={handleSelectChange}
            filterType={filterType}
            setFilterType={setFilterType}
            filterCreativeText={filterCreativeText}
            setFilterCreativeText={setFilterCreativeText}
            showOptions={showOptions}
            setShowOptions={setShowOptions}
            setCreativeAdType={setCreativeAdType}
            creativeAdType={creativeAdType}
            setIsModalOpen={setIsModalOpen}
            isModalOpen={isModalOpen}
          />
        </div>

        <CustomizeColumnsModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          source={source}
          allColumnDefs={allColumnDefs}
          currentColumns={finalSavedColumns}
          onUpdateColumns={handleUpdateColumns}
          isLoading={isLoading || updateColumnsMutation.isLoading}
        />

        <DataTable
          columns={youtubeColumns}
          data={paginatedData}
          customStyles={customStyles}
          pagination
          paginationServer
          paginationTotalRows={sortedData.length}
          onChangePage={handlePageChange}
          onChangeRowsPerPage={handleRowsPerPageChange}
          paginationRowsPerPageOptions={[10, 15, 20, 25, 30]}
          paginationDefaultPage={currentPage}
          paginationPerPage={rowsPerPage}
          onSort={handleSort}
          sortServer={true}
        />
      </div>
    </>
  );
};

export default CreativeTable;
