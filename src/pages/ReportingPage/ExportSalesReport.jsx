import React from "react";
import * as XLSX from "xlsx-js-style"; // Use xlsx-js-style for styling
import { exportLogo } from "../../assets";
import { Tooltip } from "react-tooltip";

const ExportSalesReport = ({ salesReportData }) => {
  console.log(salesReportData);

  // Check if salesReportData is null, undefined, or not an array
  if (!salesReportData || !Array.isArray(salesReportData)) {
    return null;
  }

  const excelData = salesReportData.map((data) => ({
    Date: data.order_date,
    Name: data.name,
    // Phone: data.phone,
    // Email: data.email,
    "Origin Source": data.first_adsource,
    "Last Source": data.last_adsource,
    Total: data.total,
    "Total Touchpoint": data.interactions_count,
    // "Customer Journey": data.id,
  }));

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
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Report");

    // Save the file
    XLSX.writeFile(workbook, "Sales Report.xlsx");
  };

  return (
    <div className="export-container">
      {/* Button with Tooltip */}
      <button
        id="export-button" // Give the button an ID for anchorSelect to work
        onClick={exportToExcel}
        className="export-button"
        aria-label="Export Sales Report"
      >
        <img src={exportLogo} alt="Export" />
      </button>

      {/* Tooltip */}
      <Tooltip
        anchorSelect="#export-button" // Select the button with ID 'export-button'
        content="Export Sales Report"
        place="top"
        className="tooltip"
        style={{
          background: "#424448", // Change background color here
          fontSize: "12px", // Adjust the font size here
          // top: "-10px", // Adjust vertical position
        }}
      />
    </div>
  );
};

export default ExportSalesReport;
