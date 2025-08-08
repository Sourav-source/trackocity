import React, { useMemo, useState, useCallback, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
} from "reactflow";
import "reactflow/dist/style.css";
import "./MarketingDashboard.css";
import { setExpandedByPosition } from "../../redux/reducers/tableDataSlice";
import { useDispatch, useSelector } from "react-redux";
import { smsLogo, whatsappLogo } from "../../assets";

// Custom Edge component for curved connections
const CustomEdge = ({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style = {},
}) => {
  // Calculate control points for a more pronounced curve
  const xOffset = Math.abs(targetX - sourceX) * 0.4; // 40% of the horizontal distance

  // Define the path using custom cubic bezier curve
  const path = `M${sourceX},${sourceY} C${sourceX + xOffset},${sourceY} ${
    targetX - xOffset
  },${targetY} ${targetX},${targetY}`;

  const edgeStyle = {
    stroke: "#f97316",
    strokeWidth: 2,
    ...style,
  };

  return (
    <path
      id={id}
      className="react-flow__edge-path custom-edge-path"
      d={path}
      style={edgeStyle}
    />
  );
};

// Channel Node component that adapts based on channel type
const ChannelNode = ({ data }) => {
  return (
    <div
      className={`node-card ${data.channelType.toLowerCase()}`}
      onClick={data.onClick}
      style={{ cursor: "pointer" }}
    >
      <Handle
        type="target"
        position="left"
        style={{ background: "#1a1a1a", border: "2px solid #444" }}
      />
      <div className="node-header">
        <span className={`node-icon ${data.channelType.toLowerCase()}`}>
          {getChannelIcon(data.channelType)}
        </span>
        {formatChannelName(data.channelType)}
        {!data.expanded && (
          <span className="expand-hint"> (Click to expand)</span>
        )}
      </div>
      <div className="node-content">
        <div>
          Revenue: <strong>{formatNumber(data.revenue)}</strong>
        </div>
        <div>
          Sales: <strong>{data.sales}</strong>
        </div>
        <div>
          % of total Revenue:{" "}
          <strong>
            {((Number(data.revenue) / Number(data.total)) * 100).toFixed(1)}%
          </strong>
        </div>
      </div>
      <Handle
        type="source"
        position="right"
        style={{ background: "#1a1a1a", border: "2px solid #444" }}
      />
    </div>
  );
};

// Overall node component
const OverallNode = ({ data }) => {
  return (
    <div
      className="node-card overall"
      onClick={data.onClick}
      style={{ cursor: "pointer" }}
    >
      <div className="node-header">
        {formatChannelName(data.channelType)}
        {!data.expanded && (
          <span className="expand-hint"> (Click to expand)</span>
        )}
      </div>
      <div className="node-content">
        <div className="overall-revenue">{formatNumber(data.revenue)}</div>
        <div className="overall-sales">
          {data.sales} Sales <span className="overall-percent">· 100%</span>
        </div>
      </div>
      <Handle
        type="target"
        position="left"
        style={{ background: "#1a1a1a", border: "2px solid #444" }}
      />
    </div>
  );
};

// Helper function to format channel names
function formatChannelName(channel) {
  if (channel === "el") return "External Link";
  return channel.charAt(0).toUpperCase() + channel.slice(1);
}

// Helper function to format numbers with commas but no dollar sign
function formatNumber(numStr) {
  return Number(parseFloat(numStr).toFixed(2)).toLocaleString();
}

// Helper function to get the appropriate icon for each channel type
function getChannelIcon(channelType) {
  switch (channelType.toLowerCase()) {
    case "google":
      return <img src="/meta 2 (1).png" alt="Google" width="18" height="18" />;
    case "facebook":
      return <img src="/meta 2.png" alt="Facebook" width="25" height="25" />;
    case "linkedin":
      return (
        <img src="/linkedin 1.png" alt="LinkedIn" width="18" height="18" />
      );
    case "social":
      return <img src="/social.png" alt="Social" width="18" height="18" />;
    case "email":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="white"
        >
          <path
            d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
            fill="#DB4437"
          />
        </svg>
      );
    case "organic":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="white"
        >
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"
            fill="#34A853"
          />
        </svg>
      );
    case "whatsapp":
      return <img src={whatsappLogo} alt="Whatsapp" width="18" height="18" />;
    case "sms":
      return <img src={smsLogo} alt="sms" width="18" height="18" />;
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="white"
        >
          <path
            d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
            fill="#9E9E9E"
          />
        </svg>
      );
  }
}

// Define custom node and edge types
const nodeTypes = {
  channel: ChannelNode,
  overall: OverallNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

export default function MarketingDashboardGraph({
  custJrData,
  isCustomerPathOpen,
}) {
  const dispatch = useDispatch();
  const { expandedByPosition } = useSelector((state) => state.table);

  // Initialize the initial state - we'll set "overall" as expanded by default
  useEffect(() => {
    // Only set initial state if expandedByPosition is empty (first render)
    if (!expandedByPosition || Object.keys(expandedByPosition).length === 0) {
      dispatch(setExpandedByPosition({ 0: "overall" }));
    }
  }, [dispatch, expandedByPosition]);

  // Computed expanded nodes set from the expandedByPosition state
  const expandedNodes = useMemo(() => {
    return new Set(Object.values(expandedByPosition));
  }, [expandedByPosition]);

  // If data is in a JSON wrapper, extract it
  const data = useMemo(() => {
    if (!custJrData) return [];
    if (custJrData.json) return custJrData.json;
    return custJrData;
  }, [custJrData]);

  // Parse a path from the JSON data to extract all elements
  const parsePathToElements = useCallback((pathString) => {
    if (!pathString) return [];
    return pathString.split(" : ").map((p) => p.trim());
  }, []);

  // Generate a unique node ID from path and position
  const generateNodeId = useCallback((path, pos) => {
    return `${path}-${pos}`;
  }, []);

  // Handle click on any node
  const handleNodeClick = useCallback(
    (nodeId) => {
      console.log(`Node clicked: ${nodeId}`);

      // Parse the node ID to get position and path
      const { pos, path } = parseNodeId(nodeId);

      // Create a new object from the current state
      const newExpandedByPosition = { ...(expandedByPosition || {}) };

      // If this node is already expanded, close it
      if (newExpandedByPosition[pos] === nodeId) {
        delete newExpandedByPosition[pos];
      } else {
        // Otherwise expand this node and close any other at the same position
        newExpandedByPosition[pos] = nodeId;

        // Remove any expanded nodes at higher positions
        Object.keys(newExpandedByPosition).forEach((position) => {
          if (parseInt(position) > pos) {
            delete newExpandedByPosition[position];
          }
        });
      }

      // Dispatch the action with the new object
      dispatch(setExpandedByPosition(newExpandedByPosition));
    },
    [dispatch, expandedByPosition]
  );

  // Helper to extract path and position from node ID
  const parseNodeId = (nodeId) => {
    if (nodeId === "overall") return { path: "overall", pos: 0 };

    const parts = nodeId.split("-");
    const pos = parseInt(parts[parts.length - 1]);
    const path = parts.slice(0, parts.length - 1).join("-");

    return { path, pos };
  };

  // Process the data to create nodes and edges
  const { nodes, edges } = useMemo(() => {
    if (!data || data.length === 0) {
      return { nodes: [], edges: [] };
    }

    // Prepare data
    const overallTotal =
      data.find((item) => item.parent === "overall")?.total || "0";
    const totalSales = data
      .filter((item) => item.parent === "overall")
      .reduce((sum, item) => sum + item.sales, 0);

    // Find all distinct positions
    const positions = [...new Set(data.map((item) => item.pos))].sort(
      (a, b) => a - b
    );
    const maxPosition = Math.max(...positions);

    // Track created nodes to avoid duplicates
    const createdNodeIds = new Set();
    const nodesArray = [];
    const edgesArray = [];

    // Y position tracking by position column and channel
    const yPositionsByColumn = {}; // Track the next available Y position for each column
    const nodePositionMap = new Map(); // Store position for each created node

    // Initialize yPositionsByColumn for each position
    for (let i = 0; i <= maxPosition; i++) {
      yPositionsByColumn[i] = 50; // Start at 50px from top
    }

    // First, create the overall node
    const overallNode = {
      id: "overall",
      data: {
        id: "overall",
        channelType: "Overall",
        revenue: overallTotal,
        sales: totalSales,
        total: overallTotal,
        onClick: () => handleNodeClick("overall"),
        expanded: expandedNodes.has("overall"),
      },
      position: { x: maxPosition * 350, y: 200 }, // Position overall node
      type: "overall",
      className: "dark-node overall-node",
    };

    nodesArray.push(overallNode);
    createdNodeIds.add("overall");
    nodePositionMap.set("overall", { x: maxPosition * 350, y: 200 });

    // Helper function to determine if a node should be included
    const shouldIncludeNode = (item) => {
      // MODIFIED: Always include the top-level nodes (pos=1) regardless of overall expansion state
      if (item.pos === 1) {
        return true;
      }

      // For deeper nodes, check if their parent is expanded
      if (item.pos > 1) {
        // Try to find the parent node in the previous position
        const parentPath = item.path
          .split(" : ")
          .slice(0, item.pos - 1)
          .join(" : ");
        const parentNodeId = generateNodeId(parentPath, item.pos - 1);

        return expandedNodes.has(parentNodeId);
      }

      return false;
    };

    // Create nodes for each item in the data
    data.forEach((item) => {
      // Skip overall entries (already created the overall node)
      if (item.parent === "overall" && item.pos !== 1) {
        return;
      }

      // For top level nodes, connect to overall
      if (item.pos === 1) {
        const nodeId = generateNodeId(item.channel, item.pos);

        // Skip if already created
        if (createdNodeIds.has(nodeId)) {
          return;
        }

        // Check if this node should be included based on expanded state
        if (!shouldIncludeNode(item)) {
          return;
        }

        // Calculate position - x is based on pos, y increments for each node in same column
        const xPos = (maxPosition - item.pos) * 350;
        const yPos = yPositionsByColumn[item.pos];
        yPositionsByColumn[item.pos] += 180; // increment y for next node

        // Create node
        const node = {
          id: nodeId,
          data: {
            id: nodeId,
            channelType: item.channel,
            revenue: item.rev,
            sales: item.sales,
            total: item.total,
            onClick: () => handleNodeClick(nodeId),
            expanded: expandedNodes.has(nodeId),
          },
          position: { x: xPos, y: yPos },
          type: "channel",
          className: "dark-node",
        };

        nodesArray.push(node);
        createdNodeIds.add(nodeId);
        nodePositionMap.set(nodeId, { x: xPos, y: yPos });

        // Create edge from this node to overall
        const edgeId = `e-${nodeId}-to-overall`;
        edgesArray.push({
          id: edgeId,
          source: nodeId,
          target: "overall",
          type: "custom",
          animated: false,
          style: {
            stroke: "#f97316",
            strokeWidth: 2,
          },
          className: "dark-edge",
        });
      }
      // For deeper nodes
      else if (item.pos > 1) {
        const nodeId = generateNodeId(item.path, item.pos);

        // Skip if already created
        if (createdNodeIds.has(nodeId)) {
          return;
        }

        // Check if this node should be included based on expanded state
        if (!shouldIncludeNode(item)) {
          return;
        }

        // Find parent node
        const pathParts = item.path.split(" : ");
        const parentPath = pathParts.slice(0, item.pos - 1).join(" : ");
        const parentNodeId = generateNodeId(parentPath, item.pos - 1);

        // Skip if parent doesn't exist or isn't expanded
        if (
          !createdNodeIds.has(parentNodeId) ||
          !expandedNodes.has(parentNodeId)
        ) {
          return;
        }

        // Calculate position
        const xPos = (maxPosition - item.pos) * 350;
        const yPos = yPositionsByColumn[item.pos];
        yPositionsByColumn[item.pos] += 180; // increment y for next node

        // Create node
        const node = {
          id: nodeId,
          data: {
            id: nodeId,
            channelType: item.channel,
            revenue: item.rev,
            sales: item.sales,
            total: item.total,
            onClick: () => handleNodeClick(nodeId),
            expanded: expandedNodes.has(nodeId),
          },
          position: { x: xPos, y: yPos },
          type: "channel",
          className: "dark-node",
        };

        nodesArray.push(node);
        createdNodeIds.add(nodeId);
        nodePositionMap.set(nodeId, { x: xPos, y: yPos });

        // Create edge from this node to parent
        const edgeId = `e-${nodeId}-to-${parentNodeId}`;
        edgesArray.push({
          id: edgeId,
          source: nodeId,
          target: parentNodeId,
          type: "custom",
          animated: false,
          style: {
            stroke: "#f97316",
            strokeWidth: 2,
          },
          className: "dark-edge",
        });
      }
    });

    return { nodes: nodesArray, edges: edgesArray };
  }, [data, expandedNodes, handleNodeClick, generateNodeId]);

  const [reactNodes, setNodes, onNodesChange] = useNodesState(nodes);
  const [reactEdges, setEdges, onEdgesChange] = useEdgesState(edges);

  // Effect to update nodes and edges when expanded nodes change
  useEffect(() => {
    setNodes(nodes);
    setEdges(edges);

    // Automatically fit view whenever the node structure changes
    // Set small timeout to ensure the nodes are rendered before fitting
    const timer = setTimeout(() => {
      document.querySelector(".react-flow__controls-fitview")?.click();
    }, 100);

    return () => clearTimeout(timer);
  }, [nodes, edges, setNodes, setEdges]);

  // CSS to add to customize the flow
  const customCss = `
    .node-card {
      background: #1e1e1e;
      border-radius: 8px;
      padding: 12px;
      min-width: 180px;
      border: 2px solid #333;
      color: white;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
      transition: all 0.2s ease;
    }
    
    .node-card:hover {
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.4);
      transform: translateY(-2px);
    }
    
    .node-card.overall {
      border: 2px solid #f97316;
    }
    
    .node-card.google {
      border: 2px solid #4285F4;
    }
    
    .node-card.facebook {
      border: 2px solid #1877F2;
    }
    
    .node-card.email {
      border: 2px solid #DB4437;
    }
    
    .node-card.organic {
      border: 2px solid #34A853;
    }

    .node-card.whatsapp {
      border: 2px solid #34A853;
    }
    
    .node-card.social {
      border: 2px solid #9C27B0;
    }
    
    .node-card.linkedin {
      border: 2px solid #0077B5;
    }
    
    .node-header {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      font-weight: bold;
      border-bottom: 1px solid #333;
      padding-bottom: 5px;
    }
    
    .node-icon {
      margin-right: 6px;
      display: flex;
      align-items: center;
    }
    
    .node-content {
      font-size: 14px;
    }
    
    .expand-hint {
      font-size: 12px;
      color: #999;
      margin-left: 4px;
    }
    
    .overall-revenue {
      font-size: 20px;
      font-weight: bold;
      margin-bottom: 4px;
    }
    
    .overall-sales {
      display: flex;
      align-items: center;
    }
    
    .overall-percent {
      margin-left: 4px;
      color: #f97316;
      font-weight: bold;
    }
    
    .react-flow__edge-path {
      stroke-width: 2;
    }
    
    .dark-edge .react-flow__edge-path {
      stroke: #f97316;
      stroke-width: 2;
    }
    
    .react-flow__minimap {
      background-color: #1a1a1a !important;
    }
    
    /* Custom edge path styling */
    .custom-edge-path {
      stroke: #f97316;
      stroke-width: 2;
      stroke-linecap: round;
    }
  `;

  return (
    <div
      style={{ width: "100%", height: isCustomerPathOpen ? "100%" : "100vh" }}
    >
      <style>{customCss}</style>
      <ReactFlow
        nodes={reactNodes}
        edges={reactEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        proOptions={{ hideAttribution: true }}
        elementsSelectable={true}
        nodesConnectable={false}
        defaultEdgeOptions={{
          type: "custom", // Use our custom edge by default
          style: {
            stroke: "#f97316",
            strokeWidth: 2,
          },
        }}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={1.5}
      >
        <Background color="#1a1a1a" gap={20} size={1} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={(node) => {
            const channelType = node.data?.channelType?.toLowerCase();
            switch (channelType) {
              case "google":
                return "#4285F4";
              case "facebook":
                return "#1877F2";
              case "organic":
                return "#34A853";
              case "whatsapp":
                return "#34A853";
              case "email":
                return "#DB4437";
              case "social":
                return "#9C27B0";
              case "linkedin":
                return "#0077B5";
              case "overall":
                return "#f97316";
              default:
                return "#9E9E9E";
            }
          }}
          maskColor="rgba(0, 0, 0, 0.7)"
        />
      </ReactFlow>
    </div>
  );
}
