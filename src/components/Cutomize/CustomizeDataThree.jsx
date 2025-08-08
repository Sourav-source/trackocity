import React, { useEffect, useState } from "react";
import { closestCorners, DndContext, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import Column from "./Column";
import { arrayMove } from "@dnd-kit/sortable";
import { useDispatch, useSelector } from "react-redux";
import { changeSeq } from "../../redux/reducers/customizeColumnsSlice";
import { ColumnLoader } from "../loadingComponent/SkeletonLoader";


function CustomizeDataThree() {


  const [cols, setCols] = useState([]);


  const { allReportingTableCols, customizeColumns, updatedCols, isFetchingCustomizeColumns, all } = useSelector(
    (state) => state.customizeColumns

  );


  useEffect(() => {
    if (customizeColumns) {
      const filteredCol = customizeColumns.filter(col => {
        if (col.isCustomColumn) {
          return allReportingTableCols.some(column => column.id === col.id);
        } else {
          return allReportingTableCols.some(column => column.field === col.field);
        }
      });
      setCols(filteredCol)
    }
  }, [customizeColumns])



  useEffect(() => {

    if (updatedCols) {
      const filteredCol = updatedCols.filter(col => {
        if (col.isCustomColumn) {
          return allReportingTableCols.some(column => column.id === col.id);
        } else {
          return allReportingTableCols.some(column => column.field === col.field);
        }
      });
      setCols(filteredCol)
    }

  }, [updatedCols])


  const dispatch = useDispatch()
  const getTaskPos = (id) => cols?.findIndex((task) => {
    return task.isCustomColumn ? task.id === id : task.field === id
  });

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;
    const originalPos = getTaskPos(active.id);
    const newPos = getTaskPos(over.id);


    if (originalPos === -1 || newPos === -1) {
      console.error("Invalid positions detected:", { active, over });
      return;
    }

    setCols((cols) => {
      let updatedArray = arrayMove(cols, originalPos, newPos)
      const updatedSeqInArray = updatedArray.map((col, i) => ({ ...col, seq: i + 1 }))
      dispatch(changeSeq(updatedSeqInArray))
      return updatedSeqInArray
    });
  };

  // Define sensors with a delay for activation
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { delay: 250, tolerance: 3 },
    })
  );


  const columnCount = cols?.length

  return (
    <div className="custom-three-container" >
      <h4 className="custom-three-part-one">{columnCount} columns selected</h4>
      <div className="task"> Ad</div>

      {
        isFetchingCustomizeColumns ? <ColumnLoader /> :
          <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCorners}>
            <Column cols={cols}></Column>
          </DndContext>
      }
    </div>
  );
}

export default CustomizeDataThree;
