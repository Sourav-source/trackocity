
import { useDispatch, useSelector } from "react-redux";
import "./styles.css";
import { MdOutlineDeleteOutline } from "react-icons/md";
import DeleteConfirmationModal from "../Modal/DeleteConfirmationModal";
import { updateCusomizeCols } from "../../services/api/tableDataApis";
import { useState } from "react";
import { fetchCustomizeColumns, fetchCustomizeColumnsWithViews, updateClickedView } from "../../redux/reducers/customizeColumnsSlice";
import { toastSetter } from "../ToastContainer";

function CustomizeDataOne() {

  let { views, clickedView, view_Columns, currentView } = useSelector(
    (state) => state.customizeColumns
  );

  const [openConfirmationPopup, setOpenConfirmationPopup] = useState(null);
  const [isupdating, setIsUpdating] = useState(false)

  const closeConfirmationPopup = () => {
    setOpenConfirmationPopup(false);
  }
  const dispatch = useDispatch()

  const handleDeleteView = () => {
    const viewName = openConfirmationPopup
    setIsUpdating(true)
    updateCusomizeCols("", viewName, true).then(() => {
      dispatch(fetchCustomizeColumns());
      setOpenConfirmationPopup(null);
      toastSetter("success", 'View Deleted ');
      setIsUpdating(false)
    }).catch((errorMessage) => {
      setOpenConfirmationPopup(null);
      toastSetter("error", errorMessage);
      setIsUpdating(false)
    })

  }

  const handleViewClick = (viewName) => {
    if (Object.keys(view_Columns)?.includes(viewName)) {
      dispatch(updateClickedView({ viewName, view_Columns }))
      return
    }
    dispatch(fetchCustomizeColumnsWithViews(viewName))
  }

  const highLightedView = clickedView ? clickedView : currentView


  return (
    <>
      {
        openConfirmationPopup && <DeleteConfirmationModal
          isOpen={openConfirmationPopup}
          onClose={closeConfirmationPopup}
          onConfirm={handleDeleteView}
          msg={"Are you sure you want to delete this View?"}
          DeleteBtnText={isupdating ? "Deleting..." : "Yes"}
          disabled={isupdating}
        />
      }
      <div
        className="main-left"
        style={{
          backgroundColor: "#1b1c1e",
          maxWidth: "100%",
          borderRadius: "10px",
          padding: "20px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
          color: "#f0f0f0",
          fontFamily: "Arial, sans-serif",
          overflowY: 'hidden'
        }}
      >
        <div
          className="break custom-one"
          style={{
            borderBottom: "1px solid #333",
            marginBottom: "16px",
            paddingBottom: "10px",
          }}
        >
          <h5
            style={{
              margin: 0,
              fontSize: "18px",
              color: "#ffffff",
              fontWeight: "600",
            }}
          >
            Views
          </h5>
        </div>

        <div className="views-container" style={{
          height: "85%",
          overflowY: "scroll",
          scrollbarWidth: "none"
        }}>
          {views &&
            Array.isArray(views) &&
            views.map((view) => {

              return (
                <div
                  className="view-container"
                  key={view}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "5px 10px",
                    border: "1px solid ",
                    borderColor: currentView === view ? "#ff7b00" : "#333",
                    color: "#fff",
                    borderRadius: "6px",
                    marginBottom: "10px",
                    backgroundColor: highLightedView === view ? "#ff7b00" : "#2a2b2e",
                    cursor: "default",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (highLightedView !== view) {
                      (e.currentTarget.style.backgroundColor = "#353638")
                    }
                  }
                  }
                  onMouseLeave={(e) => {
                    if (highLightedView !== view) {
                      e.currentTarget.style.backgroundColor = "#2a2b2e";
                    }
                  }}
                  onClick={() => handleViewClick(view)}
                >
                  <p style={{
                    margin: 0,
                    color: "#dddddd",
                    fontSize: "15px"
                  }}>
                    {view}
                  </p>
                  {currentView !== view && <span
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setOpenConfirmationPopup(view)
                    }}
                    style={{
                      color: "#fff",
                      fontSize: "20px",
                      cursor: "pointer",
                    }}
                    title="Delete view"
                  >
                    <MdOutlineDeleteOutline />
                  </span>
                  }
                </div>
              );
            })}
        </div>
      </div>
    </>
  );
}

export default CustomizeDataOne;
