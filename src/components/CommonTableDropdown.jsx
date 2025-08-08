import { style } from "d3-selection";
import React from "react";

const CommonTableDropdown = ({
  label,
  options,
  selectedValue,
  onChange,
  style,
  labelStyle,
  wrapperStyle,
}) => {
  return (
    <div className="" style={wrapperStyle}>
      {label && (
        <label className="label-name" style={labelStyle}>
          {label}
        </label>
      )}
      <select
        className="select-box-value-attribute"
        value={selectedValue}
        onChange={onChange}
        id="select-box"
        style={style}
      >
        {/* <option value="">Select an option</option> */}
        {options.map((option, index) => {
          // let Icon = option?.icon;
          // console.log("icons is ", Icon);
          return (
            <option key={index} className="option" value={option.value}>
              {/* {Icon && React.createElement(Icon, { size: 18 })} */}
              {option.label}
            </option>
          );
        })}
      </select>
    </div>
  );
};

export default CommonTableDropdown;
