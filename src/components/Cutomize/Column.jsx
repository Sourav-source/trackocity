import React, { useEffect, useRef } from "react";
import "./styles.css";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import Cols from "./Cols";
function Column({ cols }) {

  const scrollContainerRef = useRef(null);

  useEffect(() => {
    // Scroll to the bottom of the container whenever the list updates
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [cols]);

  return (
    <div
      className="column-styles exclude-zoom"
      ref={scrollContainerRef}
    >
      <SortableContext items={cols.map((col) => col.isCustomColumn ? (col.id) : col.field)} strategy={verticalListSortingStrategy}>
        {cols.map((col) => (
          <Cols
            colInfo={col}
            id={col.isCustomColumn ? (col.id) : col.field}
            title={col.field}
            key={col.isCustomColumn ? (col.id) : col.field}>
          </Cols>
        ))}
      </SortableContext>
    </div>
  );
}

export default Column;
