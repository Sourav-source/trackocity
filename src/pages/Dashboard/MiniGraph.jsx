import React from "react";
import { MiniCharts } from "../../components";
import { growth_down, growth_up } from "../../assets";
import {
  formatNumber,
  roundupValues,
  transformToInternationalNumber,
} from "../../utils";
import RenderMonths from "./RenderMonths";

const MiniGraph = React.memo(
  ({ item, title, index, uniquemonths }) => {
    
    // Determines the color for growth indicator based on comparison value and item type
    // CPA has inverted color logic (negative is good, positive is bad)
    const getGrowthColor = (compare, itemTitle) => {
      const positiveColor = itemTitle === "CPA" ? "#FF3838" : "#05FF00";
      const negativeColor = itemTitle === "CPA" ? "#05FF00" : "#FF3838";
      return compare < 0 ? negativeColor : positiveColor;
    };

    // Returns the appropriate growth arrow image based on comparison value and item type
    // CPA uses inverted arrow logic (down arrow for positive growth, up arrow for negative)
    const getGrowthImage = (compare, itemTitle) => {
      const isNegative = compare < 0;
      
      // Special handling for CPA metric with inverted arrows
      if (itemTitle === "CPA") {
        return isNegative ? (
          <img style={{ transform: "scaleY(-1)" }} src={growth_up} alt="Growth indicator" />
        ) : (
          <img style={{ transform: "scaleY(-1)" }} src={growth_down} alt="Growth indicator" />
        );
      }
      
      // Standard arrow logic for other metrics
      return isNegative ? (
        <img src={growth_down} alt="Growth indicator" />
      ) : (
        <img src={growth_up} alt="Growth indicator" />
      );
    };

    return (
      <div className={`grid-item`}>
        {/* Header section containing the item title */}
        <div className="grid-item-header">
          <span className="header-content">
            <h2
              className="header-title"
              style={{
                marginLeft: "0",
              }}
            >
              {item.title}
            </h2>
          </span>
        </div>

        {/* Main data display section showing total value and growth percentage */}
        <div className="body-head-dashboard">
          <span
            className={`data-item-dashboard remove-border growth-tag-style`}
          >
            {/* Display formatted total value */}
            <h2>
              {item &&
                transformToInternationalNumber(
                  formatNumber(roundupValues(item?.total, item?.title))
                )}
            </h2>
            
            {/* Display growth percentage with appropriate color and arrow */}
            <p
              style={{ color: getGrowthColor(item?.compare, item?.title) }}
              className="graph-growth-indicator"
            >
              {formatNumber(Math.abs(Math.round(item?.compare))) + "%"}
              {getGrowthImage(item?.compare, item?.title)}
            </p>
          </span>
        </div>

        {/* Chart visualization section */}
        <div className="body-content">
          <MiniCharts
            mainTitle={title}
            data={item?.data}
            title={item?.title}
            index={index}
            roundupValues={roundupValues}
          />
        </div>
        
        {/* Month labels display section */}
        <RenderMonths index={index} uniquemonths={uniquemonths} />
      </div>
    );
  }
);

export default MiniGraph;