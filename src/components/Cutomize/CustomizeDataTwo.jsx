import { useState } from "react";
import { IoMdSearch } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { deleteUserCustomColumn, updateColumn, updateCustomColumn } from "../../redux/reducers/customizeColumnsSlice";
import { toastSetter } from "../ToastContainer";
import { MdOutlineDeleteOutline } from "react-icons/md";
import { CiEdit } from "react-icons/ci";
import DeleteConfirmationModal from "../Modal/DeleteConfirmationModal";
import { UpdateCustomColumns } from "../../services/api/tableDataApis";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";



function CustomizeDataTwo({ setEditCustomColumn, setModalOpen, modalOpen }) {

  const dispatch = useDispatch()

  let { allReportingTableCols, customizeColumns, updatedCols } = useSelector(
    (state) => state.customizeColumns
  );


  const isAvailable = (colInfo, isCustomColumn) => {
    if (isCustomColumn) {
      const { id } = colInfo

      if (updatedCols) {
        return updatedCols?.some((item) => item?.id === id)
      } else {
        return customizeColumns?.some((item) => item?.id === id)
      }
    } else {
      const fieldName = colInfo
      if (updatedCols) {
        let findFeild = updatedCols?.find((item) => item?.field === fieldName)
        return findFeild ? true : false
      } else {
        let findFeild = customizeColumns?.find((item) => item?.field === fieldName)
        return findFeild ? true : false
      }
    }

  }

  const handleCheckboxChange = (colInfo, isCustomColumn) => {
    if (isCustomColumn) {
      dispatch(updateCustomColumn(colInfo))
      return
    }
    dispatch(updateColumn(colInfo))
  };

  // for deleting custom column
  // =====================================================
  const [openConfirmationPopup, setOpenConfirmationPopup] = useState(false);

  const closeConfirmationPopup = () => {
    setOpenConfirmationPopup(false);
  }
  const handleDeleteCustomColumn = () => {
    if (typeof openConfirmationPopup === 'string') {
      const columnId = openConfirmationPopup

      const data = allReportingTableCols
        .filter((col) => col.id === columnId)

      UpdateCustomColumns(data, columnId).then(() => {
        setOpenConfirmationPopup(false);
        dispatch(deleteUserCustomColumn(columnId))
      })
        .catch((errorMessage) => {
          toastSetter("error", errorMessage);
          setOpenConfirmationPopup(false);
        })
    }
  }

  // =====================================================
  // =====================================================

  const [inputVal, setInputVal] = useState('')
  const [searchArray, setSearchArray] = useState(null)
  const handleSearch = (val) => {

    setInputVal(val)
    // console.log("searchValue", searchValue)
    if (val.length > 1) {
      setSearchArray(() => {
        return allReportingTableCols?.filter((col) => col.field.toLowerCase().includes(val.toLowerCase()))
      })
    }
    else (
      setSearchArray(null)
    )
  }


  let allCols = inputVal?.length > 1 ? searchArray : allReportingTableCols
  const [filter, setFilter] = useState('all')
  const filteredCols = filter === "all" ? allCols : filter === "custom" ? allCols.filter((col) => col.isCustomColumn) : allCols.filter((col) => !col.isCustomColumn)


  const { hasAccess } = useFeatureAccess();

  const isCustomMetricsAccessible = hasAccess("CUSTOM_METRIC")

  return (
    <div className="custom-two-container">
      <div className="custom-two-part-one">
        <div style={{ position: 'relative', width: '80%' }}>
          <IoMdSearch className="custom-search-icon" />
          <input onChange={(e) => handleSearch(e.target.value)} value={inputVal} placeholder="Search" className="search-custom"></input>
        </div>
        {/* <p className="metric-custom">Create Custom metric</p> */}

      </div>
      <p className="custom-line">EVERYONE WITH ACCESS TO THIS BUSINESS</p>
      {
        isCustomMetricsAccessible && <div className="filter-btns">
          <button className={`filter-btn ${filter === 'all' && 'active'}`} onClick={() => setFilter('all')}>All</button>
          <button className={`filter-btn ${filter === 'custom' && 'active'}`} onClick={() => setFilter('custom')}>Custom</button>
          <button className={`filter-btn ${filter === 'defaults' && 'active'} `} onClick={() => setFilter('defaults')}>Defaults</button>
          {
            filter === 'custom' && filteredCols?.length > 0 && <button
              className={`create-custom-metrics-btn `}
              onClick={() => setModalOpen(!modalOpen)}
            >
              Create Custom Column
            </button>
          }
        </div>
      }
      <div className="custom-two-part-two" style={!isCustomMetricsAccessible ? {
        paddingTop: '0.5rem',
        marginTop: '1rem',
        height: "90%"
      } : {}}>
        {
          isCustomMetricsAccessible && <DeleteConfirmationModal
            isOpen={openConfirmationPopup}
            onClose={closeConfirmationPopup}
            onConfirm={handleDeleteCustomColumn}
            msg={"Are you sure you want to delete this column?"}
          />
        }
        {filteredCols?.map((col, index) => {
          const { name, field, isCustomColumn } = col

          const isChecked = isCustomColumn
            ? isAvailable(col, true)
            : isAvailable(field);

          return <div
            key={`${col?.field}-${isChecked}`}
            className="ticks">
            {isCustomColumn ?
              <>
                <input
                  type="checkbox"
                  id={`line-${index}`}
                  className="line-checkbox custom-checkbox"
                  checked={isChecked}
                  onChange={() => handleCheckboxChange(col, true)}
                />
                <label htmlFor={`line-${index}`} className="line-text">
                  {name}
                </label>
                <button onClick={() => { setEditCustomColumn(col) }} style={{ cursor: 'pointer', padding: '0', border: 0, background: 'none', color: 'white' }}><CiEdit size={18} /></button>
                <button onClick={() => setOpenConfirmationPopup(col.id)} style={{ cursor: 'pointer', padding: '0', border: 0, background: 'none', color: 'white' }}><MdOutlineDeleteOutline size={18} /></button>
              </>
              :
              <>
                <input
                  type="checkbox"
                  id={`line-${index}`}
                  className="line-checkbox custom-checkbox"
                  checked={isChecked}
                  onChange={() => handleCheckboxChange(field)}
                />
                <label htmlFor={`line-${index}`} className="line-text">
                  {name}
                </label>
              </>
            }
          </div>
        })}

        {
          isCustomMetricsAccessible && filteredCols?.length === 0 && <div style={{ display: 'grid', placeItems: "center", minHeight: '8rem' }}>
            No Columns Found 😕
            {filter === 'custom' && <button
              className={`create-custom-metrics-btn`}
              onClick={() => setModalOpen(!modalOpen)}
            >
              Create Custom Column
            </button>}
          </div>
        }

      </div>


    </div >
  );
}

export default CustomizeDataTwo;
