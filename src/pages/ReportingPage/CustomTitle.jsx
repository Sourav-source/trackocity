import React, { useState, useEffect } from "react";
import { DatePicker } from "../../components";
import ExportReport from "./ExportReport";
import { setCompareDate } from "../../redux/reducers/dateSlice";
import { useDispatch, useSelector } from "react-redux";
import { clearTableCompareData } from "../../redux/reducers/tableCompareDataSlice";
import { MdOutlineCancel } from "react-icons/md";
import { attrLogo, customizeColumnsBtnIcons } from "../../assets";
import { FiFilter } from "react-icons/fi";
import Modal from "../../components/Modal/Modal";
import Select from "react-select";
import { components } from "react-select";
import "./customtitle.css";
import { getProductDetail } from "../../services/api/tableDataApis";
import {
  setClickHandling,
  setSelectedTableProducts,
  setWindowAttribution,
  updateToggleState,
} from "../../redux/reducers/tableDataSlice";
import { LiaToggleOnSolid, LiaToggleOffSolid } from "react-icons/lia";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { toastSetter } from "../../components/ToastContainer";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";
import CommonTableDropdown from "../../components/CommonTableDropdown";
import CustomizeColumnBtn from "../../components/Reporting/customizeColmunBtn/CustomizeColumnBtn";
import CustomizeColumnPopup from "../../components/Reporting/customizeColmunBtn/CustomizeColumnPopup";

const CustomTitle = ({
  date,
  selectedDates,
  isPopupOpen,
  openPopup,
  closePopup,
  updateSelectedDates,
  cancelSelectedDates,
  setDate,
  tableDataa,
  tableDataComparee,
  tableDataFetching,
  isFetchingTablee,
  selectedCompareDates,
  updatedSelectedCompareDates,
  comparedate,
  setSelectedCompareDates,

}) => {

  const [isPopupOpenCompare, setPopupOpenCompare] = useState(false);
  // const { tableCompareData, isCompareFetching } = useSelector(
  //   (state) => state.compareTable
  // );
  const [modalView, setModalView] = useState(() => {
    return localStorage.getItem("modalView") || "showFilter";
  });
  const openPopupCompare = () => {
    setPopupOpenCompare(true);
  };

  const closePopupCompare = () => {
    setPopupOpenCompare(false);
  };

  const { agencyAccounts, currentClient, loading, error } = useSelector(
    (state) => state.agency
  );

  const dispatch = useDispatch();
  const { selectedTableProducts, clickHandling, windowAttribution } =
    useSelector((state) => state.table);
  const { toggleState } = useSelector((state) => state.table);
  // State to store products from API
  const [products, setProducts] = useState([]);
  // State to store selected products
  const [selectedProduct, setSelectedProduct] = useState(selectedTableProducts);
  const [toggle, setToggle] = useState(toggleState);

  const clearCompareDates = () => {
    dispatch(setCompareDate([]));
    setSelectedCompareDates([]);
    dispatch(clearTableCompareData());
    setToggle(false);
  };

  const [isFirstModalOpen, setIsFirstModalOpen] = useState(false);
  const [isSecondModalOpen, setIsSecondModalOpen] = useState(false);

  const [clickHandlingLocal, setClickHandlingLocal] = useState(clickHandling);
  const [windowAttributionLocal, setWindowAttributionLocal] =
    useState(windowAttribution);

  useEffect(() => {
    // Sync local state with Redux state when modal opens
    if (isFirstModalOpen) {
      setClickHandlingLocal(clickHandling);
      setWindowAttributionLocal(windowAttribution);
    }
    // Sync Redux state with local state when modal closes
  }, [clickHandling, windowAttribution, isFirstModalOpen]);

  const handleWindowAttributionChange = (e) => {
    setWindowAttributionLocal(e.target.value);
  };

  const handleClickHandlingChange = (e) => {
    setClickHandlingLocal(e.target.value);
  };

  const handleAttributes = () => {
    dispatch(setClickHandling(clickHandlingLocal));
    dispatch(setWindowAttribution(windowAttributionLocal));
    setIsFirstModalOpen(false);
  };

  const clearAttributes = () => {
    dispatch(setClickHandling("paid"));
    dispatch(setWindowAttribution("null"));
    setClickHandlingLocal("paid");
    setWindowAttributionLocal("null");
    setIsFirstModalOpen(false);
  };

  useEffect(() => {
    // Fetch products from API
    const fetchProducts = async () => {
      const response = await getProductDetail();
      const formattedProducts = response?.data?.map((item) => ({
        value: item.product,
        label: item.product,
      }));
      // Check if the response is empty and set a default value
      if (
        formattedProducts.length === 1 &&
        formattedProducts[0].value === null
      ) {
        setProducts([
          { value: null, label: "No Products Found", isDisabled: true },
        ]);
      } else {
        setProducts(formattedProducts);
      }
    };
    fetchProducts();
  }, [currentClient?.workspace]);

  useEffect(() => {
    // Ensure selectedTableProducts is always an array
    const productsArray = Array.isArray(selectedTableProducts)
      ? selectedTableProducts
      : selectedTableProducts
        ? [selectedTableProducts]
        : [];
    setSelectedProduct(productsArray);
  }, [selectedTableProducts]);

  // Handle selection change
  const handleChange = (selectedOptions) => {
    const newSelection = selectedOptions || [];

    // Check if trying to select more than 3 products
    if (newSelection.length > 3) {
      toastSetter("error", "You can select maximum 3 products");
      return; // Don't update the selection
    }

    setSelectedProduct(newSelection);
  };

  // Handle apply button click
  const handleApply = () => {
    // Compare arrays properly
    const currentProducts = Array.isArray(selectedTableProducts)
      ? selectedTableProducts
      : [];
    const hasProductsChanged =
      JSON.stringify(selectedProduct) !== JSON.stringify(currentProducts);

    if (hasProductsChanged) {
      dispatch(setSelectedTableProducts(selectedProduct));
      localStorage.setItem(
        "selectedTableProducts",
        JSON.stringify(selectedProduct)
      );
    }
    if (toggle !== toggleState) {
      dispatch(updateToggleState(toggle));
      localStorage.setItem("toggleState", JSON.stringify(toggle));
    }
    closeFirstModal();
  };

  const handleCancel = () => {
    localStorage.setItem("toggleState", JSON.stringify(false));
    localStorage.setItem("selectedTableProducts", JSON.stringify([]));
    dispatch(setSelectedTableProducts([]));
    setSelectedProduct([]);
    dispatch(updateToggleState(false)); // Now it will set to false, not toggle
    clearCompareDates();
    setIsFirstModalOpen(false);
    console.log(toggle, "toggle", toggleState, "toggleState");
  };

  const openFirstModal = () => {
    setIsFirstModalOpen(true);
    if (tableDataComparee !== null && toggleState === false) {
      dispatch(setCompareDate([]));
    }
    if (tableDataComparee !== null && toggleState === true) {
      dispatch(setCompareDate(comparedate));
    }
    if (tableDataComparee === null && toggleState === true) {
      dispatch(updateToggleState(false)); // Set to false, not toggle
    }
    if (tableDataComparee === null && toggleState === false) {
      dispatch(updateToggleState(true)); // Set to true, not toggle
    }
  };

  const closeFirstModal = () => {
    const productsArray = Array.isArray(selectedTableProducts)
      ? selectedTableProducts
      : selectedTableProducts
        ? [selectedTableProducts]
        : [];
    setSelectedProduct(productsArray);
    setToggle(toggleState);
    setIsFirstModalOpen(false);
  };
  const openSecondModal = () => setIsSecondModalOpen(true);
  const closeSecondModal = () => setIsSecondModalOpen(false);

  // Sync local toggle with Redux toggleState when modal opens
  useEffect(() => {
    if (isFirstModalOpen) {
      setToggle(toggleState); // Sync Redux state to local state
    }
  }, [isFirstModalOpen, toggleState]);

  const { hasAccess } = useFeatureAccess();

  const clickHandlingOptions = [
    { value: "paid", label: "Ignore non paid clicks" },
    { value: "all", label: "Include all clicks" },
    { value: "other", label: "Ignore all other clicks" },
  ];

  const windowAttributionOptions = [
    { value: "null", label: "Lifetime" },
    { value: "7", label: "7 days" },
    { value: "15", label: "15 days" },
    { value: "30", label: "30 days" },
    { value: "60", label: "60 days" },
    { value: "180", label: "180 days" }, // Fixed: removed "days" from value to match the pattern
  ];

  return (
    <div className="custom-title-container">

      {/* Move Attribute Report outside of custom-btn-container */}
      <span className="attribute-report report-filter">
        <p>Attribute Report</p>
        {hasAccess("REPORTING_FILTER") && (
          <button
            id="tooltip-filter"
            className={`report-filter-btn ${(!selectedTableProducts ||
              (Array.isArray(selectedTableProducts) &&
                selectedTableProducts.length === 0)) &&
              clickHandling === "paid" &&
              windowAttribution === "null"
              ? "filter-off"
              : "filter-on"
              }`}
            onClick={openFirstModal}
            style={{
              border: "1px solid rgb(213, 217, 0)",
              // backgroundColor:
              //   (selectedTableProducts && selectedTableProducts.length === 0) ||
              //   !selectedTableProducts
              //     ? "#313235"
              //     : "#ff7b00",
              padding: "5px 6px",
              position: "relative",
            }}
          >
            <FiFilter size={18} />
            {!selectedTableProducts ||
              (Array.isArray(selectedTableProducts) &&
                selectedTableProducts.length === 0) ? null : (
              <p className="filter-bread-crumb">
                {Array.isArray(selectedTableProducts)
                  ? selectedTableProducts.length
                  : 1}
              </p>
            )}
          </button>
        )}
      </span>

      {/* Create a new container for date pickers and export button */}
      <span className="custom-btn-container">
        <DatePicker
          className={`reportdata`}
          openPopup={openPopup}
          date={date}
          selectedDates={selectedDates}
          isPopupOpen={isPopupOpen}
          closePopup={closePopup}
          updateSelectedDates={updateSelectedDates}
          cancelSelectedDates={cancelSelectedDates}
          setDate={setDate}
        />
        {/* <div>
          <p className="title-compare">Compare To: </p>
          <div style={{ display: "flex", position: "relative" }}>
            <DatePicker
              date={comparedate}
              selectedDates={selectedCompareDates}
              isPopupOpen={isPopupOpenCompare}
              openPopup={openPopupCompare}
              closePopup={closePopupCompare}
              updateSelectedDates={updatedSelectedCompareDates}
              cancelSelectedDates={cancelSelectedDates}
              setDate={setCompareDate}
            />
            {tableCompareData && !isCompareFetching && (
              <MdOutlineCancel
                title="Clear Comparison"
                onClick={clearCompareDates}
                style={{
                  cursor: "pointer",
                  position: "absolute",
                  right: "-8px",
                  top: "-8px",
                }}
                size={20}
              />
            )}
          </div>
        </div> */}


        <CustomizeColumnBtn />

        {tableDataa && <ExportReport tableData={tableDataa} />}
      </span>
      <Modal
        isOpen={isFirstModalOpen}
        onClose={closeFirstModal}
        height="250px"
        minHeight="222px"
      >
        {/* <div className="modal-content"> */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "left",
              gap: "10px",
              // borderBottom: "1px solid #E5E5E5",
              padding: "2px 4px",
              cursor: "pointer",
              minWidth: "120px",
              color: modalView !== "showFilter" ? "#898989" : undefined,
              background: modalView !== "showFilter" ? "#3c3c3c" : undefined,
            }}
            onClick={() => setModalView("showFilter")}
          >
            <FiFilter />
            <p style={{ marginBottom: "2px", fontSize: "18px" }}>Filters</p>
            {!selectedTableProducts ||
              (Array.isArray(selectedTableProducts) &&
                selectedTableProducts.length === 0) ? (
              <p
                style={{
                  fontSize: "14px",
                  fontWeight: "normal",
                  color: "#fff",
                }}
              >
                (0)
              </p>
            ) : (
              <p
                style={{
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#ff7b00",
                }}
              >
                (
                {Array.isArray(selectedTableProducts)
                  ? selectedTableProducts.length
                  : 1}
                )
              </p>
            )}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "left",
              gap: "10px",
              // borderBottom: "1px solid #E5E5E5",
              padding: "2px 4px",
              cursor: "pointer",
              minWidth: "120px",
              color:
                modalView !== "showWindowAttributes" ? "#898989" : undefined,
              background:
                modalView !== "showWindowAttributes" ? "#3c3c3c" : undefined,
            }}
            onClick={() => setModalView("showWindowAttributes")}
          >
            <img
              src={attrLogo}
              alt="attr"
              style={{
                width: "20px",
                height: "20px",
              }}
            />{" "}
            <p style={{ marginBottom: "2px", fontSize: "18px" }}>Attributes</p>
          </div>
        </div>
        {modalView === "showFilter" ? (
          <>
            <div
              className="custom-btn-container"
              style={{ padding: "10px", marginTop: "10px" }}
            >
              <p style={{ marginBottom: "2px", fontSize: "15px" }}>
                Compare Range
              </p>
              <div
                style={{
                  fontSize: "14px",
                  padding: "4px 8px",
                  borderRadius: "4px",
                  border: "1px solid #fff",
                  color: "#858687",
                }}
              >
                Between
              </div>
              <div style={{ display: "flex", position: "relative" }}>
                <DatePicker
                  date={comparedate}
                  selectedDates={selectedCompareDates}
                  isPopupOpen={isPopupOpenCompare}
                  openPopup={openPopupCompare}
                  closePopup={closePopupCompare}
                  updateSelectedDates={updatedSelectedCompareDates}
                  cancelSelectedDates={cancelSelectedDates}
                  setDate={setCompareDate}
                />
                {tableDataComparee && !isFetchingTablee && (
                  // <MdOutlineCancel
                  //   title="Clear Comparison"
                  //   onClick={clearCompareDates}
                  //   style={{
                  //     cursor: "pointer",
                  //     position: "absolute",
                  //     right: "-8px",
                  //     top: "-8px",
                  //   }}
                  //   size={20}
                  // />
                  <p
                    onClick={clearCompareDates}
                    title="Clear Comparison"
                    className="hoverable"
                    style={{
                      fontSize: "12px",
                      color: "#ff7b00",
                      textDecoration: "none",
                      cursor: "pointer",
                      position: "absolute",
                      right: "-8px",
                      top: "-17px",
                    }}
                  >
                    Clear
                  </p>
                )}
              </div>

              {/* New Block */}
              <div
                style={{
                  marginLeft: "auto",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {toggle ? (
                  <LiaToggleOnSolid
                    title="Toggle Off"
                    onClick={() => setToggle(false)}
                    style={{
                      cursor: "pointer",
                      color: "#ff7b00",
                      fontSize: "24px",
                    }}
                  />
                ) : (
                  <LiaToggleOffSolid
                    title="Toggle On"
                    onClick={() =>
                      comparedate.length !== 0
                        ? setToggle(true)
                        : toastSetter(
                          "info",
                          "Please select a date range to compare"
                        )
                    }
                    style={{
                      cursor: "pointer",
                      color: "#fff",
                      fontSize: "24px",
                    }}
                  />
                )}
                <p style={{ marginLeft: "10px", fontSize: "15px" }}>Compare</p>
              </div>
            </div>
            <div className="custom-btn-container" style={{ padding: "10px" }}>
              <p
                style={{
                  marginBottom: "2px",
                  fontSize: "15px",
                  width: "162px",
                }}
              >
                Products&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              </p>
              <div
                style={{
                  fontSize: "14px",
                  padding: "4px 8px",
                  borderRadius: "4px",
                  border: "1px solid #fff",
                  color: "#858687",
                  width: "102px",
                }}
              >
                Include&nbsp;&nbsp;
              </div>
              {/* React Select dropdown */}
              <Select
                // className="custom-select"
                options={products}
                isMulti={true} // Enable multi-select
                // onMenuClose={
                //   selectedProducts === selectedTableProducts && handleChange
                // }
                onChange={handleChange}
                placeholder="Select products..."
                value={selectedProduct} // Now expects an array
                // value={selectedProduct?.value ? selectedProduct : null} // Fix: Show null if empty
                isClearable
                styles={{
                  control: (base, state) => ({
                    ...base,
                    // width: "395px",
                    // minHeight: "28px",
                    // height: "28px",
                    fontSize: "14px",
                    borderColor: state.isFocused ? "#cdac00" : "#d6b241",
                    boxShadow: state.isFocused ? "0 0 0 1px #cdac00" : "none",
                    backgroundColor: "#1b1c1e",
                    color: "#fff",
                    ":hover": {
                      borderColor: "#cdac00",
                    },
                  }),
                  valueContainer: (base) => ({
                    ...base,
                    // height: "28px",
                    padding: "0 8px",
                    display: "flex",
                    alignItems: "center",
                    backgroundColor: "#1b1c1e",
                    color: "#fff",
                    minHeight: "32px",
                    maxHeight: "45px", // Limit height to prevent excessive growth
                    overflow: "hidden",
                  }),
                  input: (base) => ({
                    ...base,
                    margin: 0,
                    padding: 0,
                    color: "#fff",
                    minWidth: "1px",
                    caretColor: "#fff",
                    lineHeight: "2",
                  }),
                  placeholder: (base) => ({
                    ...base,
                    position: "absolute",
                    left: "8px",
                    fontSize: "14px",
                    color: "#858687",
                  }),
                  multiValue: (base, { data }) => {
                    const index = selectedProduct.findIndex(
                      (product) => product.value === data.value
                    );
                    const isEven = index % 2 === 0;
                    return {
                      ...base,
                      fontSize: "12px",
                      backgroundColor: isEven ? "#cdac00" : "#fff",
                      color: isEven ? "#000" : "#000",
                      fontWeight: "bold",
                      margin: "1px 2px",
                      maxWidth: "120px", // Limit width to prevent line breaks
                      overflow: "hidden",
                    };
                  },
                  multiValueLabel: (base, { data }) => {
                    const index = selectedProduct.findIndex(
                      (product) => product.value === data.value
                    );
                    const isEven = index % 2 === 0;
                    return {
                      ...base,
                      color: isEven ? "#000" : "#000",
                      fontSize: "12px",
                      padding: "2px 4px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: "90px", // Leave space for the remove button
                      display: "block",
                    };
                  },
                  multiValueRemove: (base, { data }) => {
                    const index = selectedProduct.findIndex(
                      (product) => product.value === data.value
                    );
                    const isEven = index % 2 === 0;
                    return {
                      ...base,
                      color: isEven ? "#000" : "#000",
                      ":hover": {
                        backgroundColor: isEven ? "#000" : "#cdac00",
                        color: isEven ? "#fff" : "#000",
                      },
                    };
                  },
                  menu: (base) => ({
                    ...base,
                    backgroundColor: "#1b1c1e",
                    color: "#fff",
                    fontSize: "14px",
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused ? "#333" : "#1b1c1e",
                    color: "#fff",
                    fontSize: "14px",
                    ":hover": {
                      backgroundColor: "#cdac00",
                      color: "#000",
                    },
                  }),
                }}
                components={{
                  // Custom MultiValueLabel with tooltip
                  MultiValueLabel: ({ data, ...props }) => (
                    <div>
                      <div
                        data-tooltip-id={`tooltip-multivalue-${data.value}`}
                        style={{
                          fontSize: "12px",
                          padding: "2px 4px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxWidth: "90px",
                          display: "block",
                          cursor: "pointer",
                        }}
                      >
                        {data.label}
                      </div>
                      <Tooltip
                        id={`tooltip-multivalue-${data.value}`}
                        content={data.label}
                        place="top"
                        style={{
                          background: "#424448",
                          fontSize: "12px",
                          zIndex: 9999,
                        }}
                      />
                    </div>
                  ),
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "30px",
                alignItems: "center",
                padding: "16px 0",
              }}
            >
              <button
                className="report-filter-btn"
                onClick={handleApply}
                style={{ width: "145px" }}
              >
                Apply Filters
              </button>
              <button
                className="report-filter-btn"
                onClick={handleCancel}
                style={{
                  border: "1px solid #d5d900",
                  color: "#fff",
                  fontFamily: "Lato",
                  fontSize: "13px",
                  fontStyle: "normal",
                  fontWeight: "500",
                  lineHeight: "normal",
                  backgroundColor: "transparent",
                  width: "145px",
                }}
              >
                Clear
              </button>
            </div>
          </>
        ) : (
          <>
            <div
              className="attribute-flex"
              style={{
                marginTop: "20px",
                padding: "0 15px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <CommonTableDropdown
                label="Click Handling"
                options={clickHandlingOptions}
                selectedValue={clickHandlingLocal}
                onChange={handleClickHandlingChange}
                className="select-box-value-trafficSource"
                style={{
                  width: "192px",
                  backgroundColor: "#1b1c1e",
                  borderColor: "#d6b241",
                  borderRadius: "4px",
                  borderStyle: "solid",
                  borderWidth: "1px",
                  boxShadow: "none",
                  boxSizing: "border-box",
                  fontSize: "14px",
                  color: "#fff",
                }}
                labelStyle={{
                  fontSize: "15px",
                  fontWeight: "400",
                }}
              />
              <CommonTableDropdown
                label="Window Attribution"
                options={windowAttributionOptions}
                selectedValue={windowAttributionLocal}
                onChange={handleWindowAttributionChange}
                className="select-box-value-trafficSource"
                style={{
                  backgroundColor: "#1b1c1e",
                  borderColor: "#d6b241",
                  borderRadius: "4px",
                  borderStyle: "solid",
                  borderWidth: "1px",
                  boxShadow: "none",
                  boxSizing: "border-box",
                  fontSize: "14px",
                  color: "#fff",
                }}
                labelStyle={{
                  fontSize: "15px",
                  fontWeight: "400",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "30px",
                alignItems: "center",
                padding: "16px 0",
                marginTop: "65px",
              }}
            >
              <button
                className="report-filter-btn"
                onClick={handleAttributes}
                style={{ width: "145px" }}
              >
                Apply Attributes
              </button>
              <button
                className="report-filter-btn"
                onClick={clearAttributes}
                style={{
                  border: "1px solid #d5d900",
                  color: "#fff",
                  fontFamily: "Lato",
                  fontSize: "13px",
                  fontStyle: "normal",
                  fontWeight: "500",
                  lineHeight: "normal",
                  backgroundColor: "transparent",
                  width: "145px",
                }}
              >
                Clear
              </button>
            </div>
          </>
        )}
        {/* <p>This is the first modal content.</p> */}
        {/* <button className="secondary-button" onClick={openSecondModal}>
            Open Second Modal
          </button> */}
        {/* </div> */}
      </Modal>
    </div>
  );
};

export default CustomTitle;
