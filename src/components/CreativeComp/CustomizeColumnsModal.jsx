import React, { useState, useEffect, useRef } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toastSetter } from "../ToastContainer";
import { IoMdSearch } from "react-icons/io";
import { FaXmark } from "react-icons/fa6";
import { MdOutlineDragIndicator } from "react-icons/md";

const SortableItem = ({ column, onRemove }) => {
  const [cursorStyle, setCursorStyle] = useState("grab");

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
    cursor: isDragging ? "grabbing" : cursorStyle,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        display: "flex",
      }}
      {...attributes}
      {...listeners}
      className="task"
      onMouseDown={() => setCursorStyle("grabbing")}
      onMouseLeave={() => setCursorStyle("grab")}
    >
      <div style={{ display: "flex", gap: "3px" }}>
        <MdOutlineDragIndicator size={20} />
        {column.name}
      </div>

      <button
        className="crossc"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(column.id);
        }}
      >
        <FaXmark size={14} />
      </button>
    </div>
  );
};

const CustomizeColumnsModal = ({
  isModalOpen,
  setIsModalOpen,
  source,
  allColumnDefs,
  currentColumns,
  onUpdateColumns,
  isLoading: parentLoading,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [localColumns, setLocalColumns] = useState([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Initialize local columns when modal opens or currentColumns change
  useEffect(() => {
    if (isModalOpen && currentColumns) {
      console.log(currentColumns, "currentColumns");
      
      // Update column names based on source
      const columnsWithUpdatedNames = currentColumns.map((col) => ({
        ...col,
        name:
          col.id === "sales" && source === "youtube"
            ? "Reported sales"
            : col.id === "sales" && source === "facebook"
            ? "Sales"
            : col.name,
      }));

      // Fix sequence numbers for selected columns that have seq: 999
      const fixedColumns = columnsWithUpdatedNames.map((col) => {
        // If column is selected but has seq: 999, it needs a proper sequence
        if (col.selected && col.seq === 999) {
          return { ...col, seq: 1 }; // Will be properly resequenced below
        }
        return col;
      });

      // Get selected columns and resequence them properly
      const selectedCols = fixedColumns.filter((col) => col.selected);
      const unselectedCols = fixedColumns.filter((col) => !col.selected);

      // Sort selected columns and assign proper sequence numbers
      const sortedSelected = selectedCols
        .sort((a, b) => a.seq - b.seq)
        .map((col, index) => ({ ...col, seq: index + 1 }));

      // Combine back with unselected columns
      const finalColumns = [...sortedSelected, ...unselectedCols];

      setLocalColumns(finalColumns);
    }
  }, [isModalOpen, currentColumns, source]);

  // Filter columns based on source (YouTube specific)
  const getFilteredColumns = (columns) => {
    return columns.filter((column) => {
      if (source === "youtube") {
        return !["revenue", "roas", "cr"].includes(column.id);
      }
      return true;
    });
  };

  const filteredAvailableColumns = getFilteredColumns(localColumns);
  
  // Order selected columns by seq value - REMOVED the seq !== 999 filter
  const selectedColumns = getFilteredColumns(
    localColumns.filter((col) => col.selected) // Only filter by selected, not seq
  ).sort((a, b) => a.seq - b.seq);

  // Keep filteredColumns in original allColumnDefs order instead of sorting by search
  const filteredColumns = filteredAvailableColumns.filter((column) =>
    column.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Create a map for quick lookup of column positions in allColumnDefs
  const columnOrderMap = {};
  allColumnDefs.forEach((col, index) => {
    columnOrderMap[col.id] = index;
  });

  // Sort filteredColumns by their original order in allColumnDefs
  const orderedFilteredColumns = filteredColumns.sort((a, b) => {
    return columnOrderMap[a.id] - columnOrderMap[b.id];
  });

  const handleColumnToggle = (columnId) => {
    setLocalColumns((prev) => {
      const currentSelectedColumns = prev.filter(col => col.selected);
      const maxSeq = currentSelectedColumns.length > 0 ? Math.max(...currentSelectedColumns.map(c => c.seq)) : 0;
      
      return prev.map((col) => {
        if (col.id === columnId) {
          return {
            ...col,
            selected: !col.selected,
            // If selecting a column, assign it the next sequence number (add to end)
            seq: !col.selected ? maxSeq + 1 : 999
          };
        }
        return col;
      });
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setLocalColumns((prev) => {
        // Get current selected columns in their current order
        const currentSelectedColumns = prev.filter((col) => col.selected)
          .sort((a, b) => a.seq - b.seq);
        
        const otherColumns = prev.filter((col) => !col.selected);
        
        // Find the indices in the sorted array for drag and drop
        const oldIndex = currentSelectedColumns.findIndex((col) => col.id === active.id);
        const newIndex = currentSelectedColumns.findIndex((col) => col.id === over.id);
        
        // Reorder the selected columns array
        const reorderedSelectedColumns = arrayMove(currentSelectedColumns, oldIndex, newIndex);

        // Update sequence numbers for the reordered columns
        const updatedSelectedColumns = reorderedSelectedColumns.map((col, index) => ({
          ...col,
          seq: index + 1,
        }));

        // Return the updated columns array
        return [...updatedSelectedColumns, ...otherColumns];
      });
    }
  };

  const handleRemoveFromSelected = (columnId) => {
    handleColumnToggle(columnId);
  };

  const handleApply = async () => {
    setIsUpdating(true);

    try {
      // Before sending to API, ensure all selected columns have proper sequence numbers
      const columnsToSend = localColumns.map((col) => {
        if (col.selected && col.seq === 999) {
          // This shouldn't happen with our fix, but just in case
          const selectedCols = localColumns.filter((c) => c.selected && c.seq !== 999);
          const maxSeq = selectedCols.length > 0 ? Math.max(...selectedCols.map(c => c.seq)) : 0;
          return { ...col, seq: maxSeq + 1 };
        }
        return col;
      });

      const success = await onUpdateColumns(columnsToSend);

      if (success) {
        setIsModalOpen(false);
        setSearchTerm("");
        toastSetter("success", "Columns updated successfully!");
      } else {
        toastSetter("error", "Failed to update column configuration");
      }
    } catch (error) {
      console.error("Error in handleApply:", error);
      toastSetter("error", "An error occurred while updating columns");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setSearchTerm("");
    // Reset local columns to original state
    if (currentColumns) {
      setLocalColumns(currentColumns);
    }
  };

  const scrollContainerRef = useRef(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [selectedColumns]);

  if (!isModalOpen) return null;

  if (parentLoading) {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
        }}
      >
        <div
          style={{
            backgroundColor: "#2d2d2d",
            color: "white",
            padding: "2rem",
            borderRadius: "0.5rem",
          }}
        >
          Loading columns...
        </div>
      </div>
    );
  }

  return (
    <>
      {isModalOpen && (
        <>
          <div
            onClick={handleCancel}
            className="cutomize-columns-overlay "
          ></div>
          <div className="cutomize-container">
            <div className="cutomize-container-1"></div>

            <div className="title-cutomize">Customise Column</div>
            <div className="cutomize-data">
              <div className="cutomize-part-one">
                <div className="cutomize-data-two">
                  <div className="custom-two-container">
                    <div className="custom-two-part-one">
                      <div style={{ position: "relative", width: "80%" }}>
                        <IoMdSearch className="custom-search-icon" />
                        <input
                          onChange={(e) => setSearchTerm(e.target.value)}
                          value={searchTerm}
                          placeholder="Search"
                          className="search-custom"
                        ></input>
                      </div>
                    </div>
                    <p className="custom-line">
                      EVERYONE WITH ACCESS TO THIS BUSINESS
                    </p>{" "}
                    <div
                      className="custom-two-part-two"
                      style={{
                        paddingTop: "0.5rem",
                        marginTop: "1rem",
                        height: "90%",
                      }}
                    >
                      {orderedFilteredColumns.map((column, index) => {
                        return (
                          <div key={column.id} className="ticks">
                            <input
                              type="checkbox"
                              id={`line-${index}`}
                              className="line-checkbox custom-checkbox"
                              checked={column.selected}
                              onChange={() => {
                                const selectedCount = filteredColumns.filter(
                                  (col) => col.selected
                                ).length;

                                // If this column is currently selected and we try to deselect it
                                if (column.selected && selectedCount <= 5) {
                                  toastSetter(
                                    "error",
                                    "Please ensure at least 5 columns are selected."
                                  );
                                  return;
                                }

                                // Otherwise proceed with toggle
                                handleColumnToggle(column.id);
                              }}
                            />
                            <label
                              htmlFor={`line-${index}`}
                              className="line-text"
                            >
                              {column.name}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="cutomize-data-three">
                  <div className="custom-three-container">
                    <h4 className="custom-three-part-one">
                      {selectedColumns.length} columns selected
                    </h4>
                    <div className="task"> Ad</div>
                    <DndContext
                      sensors={sensors}
                      onDragEnd={handleDragEnd}
                      collisionDetection={closestCenter}
                    >
                      <div
                        className="column-styles exclude-zoom"
                        ref={scrollContainerRef}
                      >
                        <SortableContext
                          items={selectedColumns.map((col) => col.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {selectedColumns.map((column) => (
                            <SortableItem
                              key={column.id}
                              column={column}
                              onRemove={() => {
                                if (selectedColumns.length <= 5) {
                                  toastSetter(
                                    "error",
                                    "Please ensure at least 5 columns are selected."
                                  );
                                  return;
                                }
                                handleRemoveFromSelected(column.id);
                              }}
                            />
                          ))}
                        </SortableContext>
                      </div>
                    </DndContext>
                  </div>
                </div>
              </div>

              <div
                className="cutomize-buttons"
                style={{
                  marginTop: "2rem",
                }}
              >
                <button
                  style={{
                    cursor: isUpdating ? "not-allowed" : "pointer",
                    background: isUpdating && "#4f4a45",
                    marginLeft: "auto",
                  }}
                  disabled={isUpdating}
                  onClick={handleCancel}
                  className="cutomize-cancel"
                >
                  Cancel
                </button>
                <button
                  style={{
                    cursor: isUpdating ? "not-allowed" : "pointer",
                    background: isUpdating && "#4f4a45",
                    marginRight: "2rem",
                  }}
                  disabled={isUpdating}
                  onClick={handleApply}
                  className="cutomize-apply"
                >
                  {isUpdating ? "Updating..." : "Apply"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default CustomizeColumnsModal;