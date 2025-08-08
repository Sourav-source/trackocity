import React, { useEffect, useState } from "react";
import "./styles.css";
// import CustomizeDataOne from "./CustomizeDataOne";
import CustomizeDataTwo from "./CustomizeDataTwo";
import CustomizeDataThree from "./CustomizeDataThree";
import { cancelUpdatedSeq, fetchCustomizeColumns, fetchCustomizeColumnsWithViews, fixedViews, updateIsColumnsDropdownOpen, updateisCustomizedColumnOpened } from "../../redux/reducers/customizeColumnsSlice";
import { useSelector, useDispatch } from "react-redux";
import { getCustomizedColumns, updateCusomizeCols } from "../../services/api/tableDataApis";
import { toastSetter } from "../ToastContainer";
import CustomColumn from "./CustomColumn";
import SaveColumnsBtn from "./SaveColumnsBtn";
import CustomizeDataOne from "./CustomizeDataOne";


function CustomizeColumns() {

  const dispatch = useDispatch();

  const [isupdating, setIsUpdating] = useState(false)
  const { updatedCols,
    isCustomizedColumnOpened, clickedView,
    customizeColumns, currentView,
    view_Columns, allReportingTableCols
  } = useSelector(
    (state) => state.customizeColumns
  );


  const { currentClient } = useSelector((state) => state.agency)

  const handleSet = () => {
    dispatch(updateisCustomizedColumnOpened())
    dispatch(cancelUpdatedSeq())
    dispatch(updateIsColumnsDropdownOpen(false))
  };

  useEffect(() => {
    dispatch(fetchCustomizeColumns());
  }, [dispatch, currentClient]);




  const getColsWithSequence = (arr) => {
    if (arr && Array.isArray(arr)) {
      return arr?.map((col, i) => {
        if (col.isCustomColumn) {
          return { ...col, seq: i + 1 }
        }
        return { field: col.field, seq: i + 1 }
      })
    }
  }

  const changeColSequence = (view_name, apply = false) => {

    //  when user updates columns and view
    if (updatedCols) {
      let data = updatedCols?.map((col, i) => {
        if (col.isCustomColumn) {
          return { ...col, seq: i + 1 }
        }
        return { field: col.field, seq: i + 1 }
      })

      setIsUpdating(true)
      let viewName = view_name

      if (!viewName && apply && clickedView) {
        viewName = clickedView
      } else if (!viewName && apply && currentView && fixedViews?.includes(currentView)) {
        viewName = 'myview'
      } else if (!viewName && apply && currentView && !fixedViews?.includes(currentView)) {
        viewName = currentView
      }


      updateCusomizeCols(data, viewName).then(() => {
        dispatch(fetchCustomizeColumns(viewName))
          .then(() => {
            handleSet();
            setIsUpdating(false);
          });
      }).catch((errorMessage) => {
        setIsUpdating(false);
        handleSet();
        toastSetter("error", errorMessage);
      });

    }

    // when uesr creates new view
    else if (!updatedCols && view_name) {
      setIsUpdating(true)

      let data
      if (view_Columns[view_name]) {
        if (clickedView || currentView) {
          const columns = view_Columns[view_name]
          data = columns.filter(col => {
            if (col.isCustomColumn) {
              return allReportingTableCols.some(column => column.id === col.id);
            } else {
              return allReportingTableCols.some(column => column.field === col.field);
            }
          });
        }
      }
      else {
        data = customizeColumns
      }
      const dataWithSeq = getColsWithSequence(data)
      updateCusomizeCols(dataWithSeq, view_name).then(() => {
        setIsUpdating(false)
        dispatch(fetchCustomizeColumnsWithViews(view_name))
      }).catch((errorMessage) => {
        setIsUpdating(false)
        handleSet()
        toastSetter("error", errorMessage);
      })
    }

    // when user simply changes current view without updating any columns
    else if (!view_name && !updatedCols && apply) {
      let data
      if (clickedView) {
        view_name = clickedView
        data = view_Columns[clickedView]
      }
      else if (currentView) {
        view_name = currentView
        data = view_Columns[currentView]
      }
      // view_Columns
      data = data.filter(col => {
        if (col.isCustomColumn) {
          return allReportingTableCols.some(column => column.id === col.id);
        } else {
          return allReportingTableCols.some(column => column.field === col.field);
        }
      })
      const dataWithSeq = getColsWithSequence(data)
      setIsUpdating(true)
      updateCusomizeCols(dataWithSeq, view_name).then(() => {
        setIsUpdating(false)
        dispatch(fetchCustomizeColumns(view_name))
        handleSet()
      }).catch((errorMessage) => {
        setIsUpdating(false)
        handleSet()
        toastSetter("error", errorMessage);
      })
    }
    else {
      handleSet()
    }

  }


  const [modalOpen, setModalOpen] = useState(false);
  const [editCustomColumn, setEditCustomColumn] = useState(false);

  return (
    isCustomizedColumnOpened && (
      <>
        <div onClick={handleSet} className="cutomize-columns-overlay ">
        </div>
        <div className="cutomize-container">
          <div className="cutomize-container-1">
          </div>

          <div className="title-cutomize">Customise Column</div>
          <div className="cutomize-data">
            <div className="cutomize-part-one">
              <div className="cutomize-data-one">
                <CustomizeDataOne />
              </div>
              <div className="cutomize-data-two">
                <CustomizeDataTwo setModalOpen={setModalOpen} modalOpen={modalOpen} setEditCustomColumn={setEditCustomColumn} />
              </div>
              <div className="cutomize-data-three">
                <CustomizeDataThree />
              </div>
            </div>

            <div className="cutomize-buttons-container cutomize-buttons">

              <SaveColumnsBtn changeColSequence={changeColSequence} />
              <div className="cutomize-buttons">
                <button
                  style={{
                    cursor: isupdating ? "not-allowed" : "pointer",
                    background: isupdating && "#4f4a45"
                  }}
                  disabled={isupdating}
                  onClick={handleSet} className="cutomize-cancel">
                  Cancel
                </button>
                <button
                  style={{
                    cursor: isupdating ? "not-allowed" : "pointer",
                    background: isupdating && "#4f4a45"
                  }}
                  disabled={isupdating}
                  onClick={() => changeColSequence(null, true)} className="cutomize-apply">
                  {isupdating ? "Updating..." : "Apply"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <CustomColumn editCustomColumn={editCustomColumn} setEditCustomColumn={setEditCustomColumn} modalOpen={modalOpen} setModalOpen={setModalOpen} />
      </>
    )
  );
}

export default CustomizeColumns;
