import React from "react";
import * as XLSX from "xlsx-js-style"; // Use xlsx-js-style for styling
import { exportLogo } from "../../assets";
import { Tooltip } from "react-tooltip";

const ExportReport = ({ tableData }) => {
  if (!tableData || !tableData.campaign || !Array.isArray(tableData.campaign)) {
    console.log("Invalid table data");
    return null;
  }

  const { campaign } = tableData;

  const handleNumber = (value, decimals = 2, defaultValue = "0.00") => {
    return isNaN(value) || value === null || value === undefined
      ? defaultValue
      : Number(value).toFixed(decimals);
  };

  const excelData = campaign.flatMap((campaignItem) =>
    campaignItem.ad_sets.flatMap((adSet) =>
      adSet.ads.map((ad) => ({
        "Campaign ID": campaignItem.campaign_id,
        "Campaign Name": campaignItem.campaign_name,
        "Ad Set ID": adSet.ad_set_id,
        "Ad Set Name": adSet.ad_set_name,
        "Ad ID": ad.ad_id,
        "Ad Name": ad.ad_name,
        Clicks: handleNumber(ad.Clicks),
        Impressions: handleNumber(ad.Impression),
        Revenue: handleNumber(ad.Revenue),
        Sales: handleNumber(ad.Sales),
        Spend: handleNumber(ad.Spend),
        Profit: handleNumber(ad.Profit),
        ROAS: handleNumber(ad.ROAS, 2, "n/a"),
        CPA: ad.CPA || "n/a",
        CPM: handleNumber(ad.CPM),
        CPC: ad.CPC || "n/a",
        "CTR %": ad["CTR %"] || "n/a",
        "CR %": ad["CR %"] || "n/a",
        "Cancel Order": handleNumber(ad.CancelOrder),
        "Cancel Revenue": handleNumber(ad.CancelRev),
        "Gross Profit": handleNumber(ad["Gross Profit"]),
        "Gross Margin %": ad["Gross Margin %"] || "n/a",
        "New Visits": handleNumber(ad["New Visits"]),
        "New Visits %": ad["New Visits %"] || "n/a",
        eCPNV: ad.eCPNV || "n/a",
        Visitor: handleNumber(ad.visitor),
      }))
    )
  );

  const exportToExcel = () => {
    // Define headers with styles
    const headers = Object.keys(excelData[0] || {});

    const headerRow = headers.map((header) => ({
      v: header,
      s: {
        font: { bold: true }, // Apply bold font
        fill: { fgColor: { rgb: "FFD3D3D3" } }, // Light grey background
      },
    }));

    // Build the worksheet
    const worksheet = XLSX.utils.aoa_to_sheet([headerRow]);

    // Add the data starting from the second row
    XLSX.utils.sheet_add_json(worksheet, excelData, {
      skipHeader: true,
      origin: "A2",
    });

    // Create the workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attribute Report");

    // Save the file
    XLSX.writeFile(workbook, "Attribute Report.xlsx");
  };

  return (
    <div className="export-container">
      {/* Button with Tooltip */}
      <button
        id="export-button" // Give it an ID for anchorSelect to work
        onClick={exportToExcel}
        className="export-button"
        aria-label="Export Report"
      >
        <img src={exportLogo} alt="Export" />
      </button>

      {/* Tooltip */}
      {/* Tooltip is moved in <Tooltips /> component */}
      {/* <Tooltip
        anchorSelect="#export-button-1" // Select the button with ID 'export-button'
        content="Export report"
        place="top"
        className="tooltip"
        style={{
          background: "#424448", // Change background color here
          top: "-10px", // Move tooltip up by 10px
          fontSize: "14px",
        }}
      /> */}
    </div>
  );
};

export default ExportReport;
