import React from "react";
import { FcGoogle } from "react-icons/fc";
import { fbLogo } from "../../assets";
import TableHoverBtn from "../../components/Reporting/TableHoverBtn";
import { useDispatch } from "react-redux";
import { setHoverId } from "../../redux/reducers/chatBotSlice";

const TrafficSourceCell = ({ row, tableDataFetching }) => {

  const dispatch = useDispatch();

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: "2px",
        width: "max-content",
        position: "relative"
      }}
      onMouseLeave={() => dispatch(setHoverId(null))}
      onMouseEnter={() => dispatch(setHoverId('trafficLevel'))}
    >
      <span style={{ marginLeft: "11px" }}>{row.src}</span>
      <p style={{ marginBottom: "4px" }}>{row.trafficSource}</p>
      {!tableDataFetching && <TableHoverBtn
        tableLevel={"trafficLevel"}
      />}
    </div>
  );
};

export default TrafficSourceCell;
