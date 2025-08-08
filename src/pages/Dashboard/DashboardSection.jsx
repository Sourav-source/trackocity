import React, { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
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
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import Dashboardgraph from "./Dashboardgraph";
import { AiOutlineDrag } from "react-icons/ai";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

// Configure AWS S3 client with credentials from environment variables
const s3Client = new S3Client({
  region: "ap-south-1",
  credentials: {
    accessKeyId: import.meta.env.VITE_REACT_APP_AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.VITE_REACT_APP_AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = import.meta.env.VITE_AWS_BUCKET_NAME;

/**
 * Generate layout file name based on workspace ID
 * Each workspace has its own layout configuration file
 * @returns {string} Layout file name for S3 storage
 * @throws {Error} If workspace ID is not found in localStorage
 */
const getLayoutFileName = () => {
  const workspaceId = localStorage.getItem("t_workSpaceId");
  if (!workspaceId) {
    throw new Error("Workspace ID not found in localStorage");
  }
  return `dashboard-layout-${workspaceId}.json`;
};

/**
 * Sortable wrapper component for individual dashboard graphs
 * Provides drag-and-drop functionality using dnd-kit library
 * @param {Object} props - Component properties
 * @param {string} props.id - Unique identifier for the sortable item
 * @param {React.ReactNode} props.children - Child components to render
 */
function SortableGraph({ id, children }) {
  // Get sortable functionality from dnd-kit
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  // Dynamic styles for drag-and-drop interaction
  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    transition,
    zIndex: isDragging ? 1 : 0,
    opacity: isDragging ? 0.8 : 1,
    cursor: "grab",
    touchAction: "none",
    display: "inline-block",
    margin: "8px",
    position: "relative",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      {children}
      {/* Drag handle positioned in top-right corner */}
      <div
        style={{
          position: "absolute",
          top: "7px",
          right: "7px",
          cursor: "grab",
          color: "#fff",
        }}
        {...listeners}
      >
        <AiOutlineDrag
          size={20}
          style={{ cursor: "grab" }}
          {...listeners}
          data-tooltip-id="drag-tooltip"
          data-tooltip-content="Click and Hold to Drag"
        />
        {/* Tooltip for drag instruction */}
        <Tooltip
          id="drag-tooltip"
          place="top"
          className="tooltip"
          style={{
            background: "#424448",
            fontSize: "12px",
          }}
        />
      </div>
    </div>
  );
}

/**
 * Main dashboard section component with drag-and-drop functionality
 * Manages layout persistence using AWS S3 and localStorage
 * @param {Object} props - Component properties
 * @param {string} props.title - Section title (e.g., "Overall", "Meta", "Google")
 * @param {Array} props.graphData - Array of graph data objects
 * @param {Array} props.dashdate - Date range for the dashboard
 */
function DashboardSection({ title, graphData, dashdate }) {
  const location = useLocation();
  
  // State for managing sortable items
  const [items, setItems] = useState([]);
  const [layoutFileName, setLayoutFileName] = useState(null);
  
  // Refs to prevent unnecessary API calls and track state
  const isSavingRef = useRef(false);
  const initialLoadDoneRef = useRef(false);
  const lastSavedLayoutRef = useRef(null);
  const lastPathnameRef = useRef(null);

  /**
   * Load layout configuration from S3 or localStorage
   * Implements a caching strategy: localStorage first, then S3 as fallback
   * @param {string} fileName - Name of the layout file in S3
   * @param {boolean} force - Force reload from S3, bypassing cache
   */
  const loadLayoutFromS3 = async (fileName, force = false) => {
    // Skip if already loaded and not forcing
    if (!force && initialLoadDoneRef.current) return;
    
    // Skip S3 call if this is just a route change within the app
    if (lastPathnameRef.current && lastPathnameRef.current !== location.pathname) {
      lastPathnameRef.current = location.pathname;
      return;
    }

    // Check localStorage first for faster loading
    const localLayoutKey = `${fileName}-${title}`;
    const localLayout = localStorage.getItem(localLayoutKey);
    
    if (localLayout && !force) {
      try {
        const savedLayout = JSON.parse(localLayout);
        const layoutMap = new Map(
          savedLayout.map(({ title, index }) => [title, index])
        );

        // Sort items based on saved layout order
        const sortedItems = [...graphData]
          .map(item => ({
            ...item,
            id: item.title,
            savedIndex: layoutMap.has(item.title) ? layoutMap.get(item.title) : Infinity
          }))
          .sort((a, b) => a.savedIndex - b.savedIndex);

        setItems(sortedItems);
        lastSavedLayoutRef.current = sortedItems;
        initialLoadDoneRef.current = true;
        return;
      } catch (e) {
        console.error("Error parsing local layout:", e);
      }
    }

    // Load from S3 if no local data or forcing reload
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: fileName,
        ResponseCacheControl: 'no-cache',
      });

      const response = await s3Client.send(command);
      const str = await new Response(response.Body).text();
      const savedLayout = JSON.parse(str);

      // Apply saved layout if exists for this section
      if (savedLayout[title] && Array.isArray(savedLayout[title])) {
        const layoutMap = new Map(
          savedLayout[title].map(({ title, index }) => [title, index])
        );

        const sortedItems = [...graphData]
          .map(item => ({
            ...item,
            id: item.title,
            savedIndex: layoutMap.has(item.title) ? layoutMap.get(item.title) : Infinity
          }))
          .sort((a, b) => a.savedIndex - b.savedIndex);

        setItems(sortedItems);
        lastSavedLayoutRef.current = sortedItems;
        
        // Cache in localStorage for faster future loads
        localStorage.setItem(localLayoutKey, JSON.stringify(savedLayout[title]));
        localStorage.setItem('lastLayoutRefresh', Date.now().toString());
        initialLoadDoneRef.current = true;
      } else {
        // Use default order if no saved layout exists
        const defaultItems = graphData.map(item => ({ ...item, id: item.title }));
        setItems(defaultItems);
        lastSavedLayoutRef.current = defaultItems;
      }
    } catch (error) {
      console.error("Error loading layout from S3:", error);
      // Fallback to default order on error
      const defaultItems = graphData.map(item => ({ ...item, id: item.title }));
      setItems(defaultItems);
      lastSavedLayoutRef.current = defaultItems;
    }
  };

  /**
   * Save layout configuration to S3 and localStorage
   * Merges with existing layouts to preserve other sections
   * @param {Array} newItems - Updated array of items with new order
   * @returns {boolean} Success status of the save operation
   */
  const saveLayoutToS3 = async (newItems) => {
    // Prevent concurrent saves
    if (!layoutFileName || isSavingRef.current) return false;
    isSavingRef.current = true;

    try {
      let allLayouts = {};
      
      // Get existing layouts from S3 to merge with current changes
      try {
        const getCommand = new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: layoutFileName,
        });
        const response = await s3Client.send(getCommand);
        const str = await new Response(response.Body).text();
        allLayouts = JSON.parse(str);
      } catch (error) {
        // File doesn't exist yet, which is fine for first save
        if (error.name !== "NoSuchKey") {
          console.error("Error reading existing layouts:", error);
        }
      }

      // Create layout configuration for current section
      const updatedLayout = newItems.map((item, index) => ({
        title: item.title,
        index,
      }));

      // Merge with existing layouts
      allLayouts[title] = updatedLayout;

      // Save updated layouts to S3
      const putCommand = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: layoutFileName,
        Body: JSON.stringify(allLayouts, null, 2),
        ContentType: "application/json",
        CacheControl: 'no-cache',
      });

      await s3Client.send(putCommand);
      
      // Update localStorage cache
      const localLayoutKey = `${layoutFileName}-${title}`;
      localStorage.setItem(localLayoutKey, JSON.stringify(updatedLayout));
      lastSavedLayoutRef.current = newItems;

      return true;
    } catch (error) {
      console.error("Error saving layout:", error);
      return false;
    } finally {
      isSavingRef.current = false;
    }
  };

  // Configure drag-and-drop sensors
  const sensors = useSensors(
    // Pointer sensor for mouse/touch interactions
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Minimum drag distance to activate
      },
    }),
    // Keyboard sensor for accessibility
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  /**
   * Handle drag end event - reorder items and save new layout
   * @param {Object} event - Drag event containing active and over items
   */
  const handleDragEnd = async (event) => {
    const { active, over } = event;

    // Only reorder if dropped on a different item
    if (over && active.id !== over.id) {
      const newItems = arrayMove(
        items,
        items.findIndex((item) => item.id === active.id),
        items.findIndex((item) => item.id === over.id)
      );

      // Update state and save to S3
      setItems(newItems);
      await saveLayoutToS3(newItems);
    }
  };

  // Initialize layout when component mounts or data changes
  useEffect(() => {
    const initializeLayout = async () => {
      try {
        const fileName = getLayoutFileName();
        setLayoutFileName(fileName);
        lastPathnameRef.current = location.pathname;

        // Check if we have cached layout data
        const localLayoutKey = `${fileName}-${title}`;
        if (!localStorage.getItem(localLayoutKey)) {
          // No cache, force load from S3
          await loadLayoutFromS3(fileName, true);
        } else {
          // Use cached data
          await loadLayoutFromS3(fileName, false);
        }
      } catch (error) {
        console.error("Error initializing layout:", error);
        // Fallback to default order
        setItems(graphData.map(item => ({ ...item, id: item.title })));
      }
    };

    initializeLayout();
  }, [graphData, title, location.pathname]);

  // Handle visibility change and window focus for layout sync
  useEffect(() => {
    let timeoutId;

    /**
     * Refresh layout when user returns to the page
     * Prevents stale layouts when multiple users modify the same workspace
     */
    const handleVisibilityChange = () => {
      if (!document.hidden && layoutFileName && lastPathnameRef.current === location.pathname) {
        clearTimeout(timeoutId);
        
        // Check if enough time has passed since last refresh (30 minutes)
        const lastRefresh = localStorage.getItem('lastLayoutRefresh');
        const shouldRefresh = !lastRefresh || (Date.now() - parseInt(lastRefresh)) > 1800000;
        
        if (shouldRefresh) {
          // Debounce the refresh to avoid multiple rapid calls
          timeoutId = setTimeout(() => {
            loadLayoutFromS3(layoutFileName, true);
            localStorage.setItem('lastLayoutRefresh', Date.now().toString());
          }, 300);
        }
      }
    };

    // Listen for visibility changes and window focus
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    // Cleanup event listeners
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
      clearTimeout(timeoutId);
    };
  }, [layoutFileName, title, location.pathname]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="dashboard-section section-bg-style">
        <div className="section-container">
          {/* Section header with title */}
          <div className="section-header">
            <h3 className="grid-item-section-header">{title}</h3>
          </div>
        </div>
        
        {/* Section body containing sortable graphs */}
        <div className="section-body">
          <div className="grid-container">
            <SortableContext
              items={items.map((item) => item.id)}
              strategy={rectSortingStrategy}
            >
              {/* Render each graph as a sortable item */}
              {items?.map((item) => (
                <SortableGraph key={item.id} id={item.id} item={item}>
                  <Dashboardgraph item={item} title={title} dashdate={dashdate} />
                </SortableGraph>
              ))}
            </SortableContext>
          </div>
        </div>
      </div>
    </DndContext>
  );
}

// Memoize component to prevent unnecessary re-renders
export default React.memo(DashboardSection);