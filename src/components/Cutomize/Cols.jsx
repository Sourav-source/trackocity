import React, { useState } from "react";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDispatch, useSelector } from "react-redux";
import { updateColumn, updateCustomColumn } from "../../redux/reducers/customizeColumnsSlice";
import { FaXmark } from "react-icons/fa6";
import { MdOutlineDragIndicator } from "react-icons/md";

function Cols({ id, title, colInfo }) {

  const dispatch = useDispatch()

  const [cursorStyle, setCursorStyle] = useState("grab");

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id,
    });
  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
    cursor: isDragging ? "grabbing" : cursorStyle,
  };

  // const handleCheckboxChange = (fieldName, isCustomColumn) => {
  //   dispatch(updateColumn(fieldName))
  // };
  const handleCheckboxChange = (colInfo, isCustomColumn) => {
    if (isCustomColumn) {
      dispatch(updateCustomColumn(colInfo))
      return
    }
    dispatch(updateColumn(colInfo))
  };

  const { allReportingTableCols } = useSelector(
    (state) => state.customizeColumns
  );

  const findName = colInfo?.isCustomColumn ? colInfo.name : allReportingTableCols?.filter((item) => item?.field === title)[0]?.name


  return (
    <>
      <div
        style={{ ...style, display: colInfo?.isCustomColumn === false ? "none" : "flex" }}
        ref={setNodeRef}
        {...attributes}
        {...listeners}

        className="task"
        onMouseDown={() => setCursorStyle("grabbing")}
        onMouseLeave={() => setCursorStyle("grab")}
      >
        <div style={{ diplay: 'flex', gap: '3px' }}>
          {/* <ButtonDots /> */}
          <MdOutlineDragIndicator size={20} />
          {findName}
        </div>
        <button
          className="crossc"
          onClick={(e) => {
            e.stopPropagation(); // Prevent @dnd-kit from intercepting the event
            colInfo?.isCustomColumn ? handleCheckboxChange(colInfo, true) : handleCheckboxChange(id);
          }}
        >
          <FaXmark size={12} />
        </button>

      </div>
    </>
  );
}

export default Cols;


