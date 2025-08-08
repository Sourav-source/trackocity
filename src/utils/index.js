//changes
export function transformToInternationalNumber(number) {
  return number?.toLocaleString("en-US");
}

export function capitalizeFirstLetter(str) {
  // Convert the first character to uppercase and the rest to lowercase
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function simplifyNumber(number) {
  if (number === 0) return "0"; // If the number is 0, return "0"

  const abbreviations = ["", "K", "M", "B", "T"]; // Abbreviations for thousand, million, billion, trillion, etc.
  const order = Math.floor(Math.log10(Math.abs(number)) / 3); // Calculate the order of magnitude

  // Divide the number by the appropriate power of 10 and round it to the nearest whole number
  const roundedNumber = Math.round(number / Math.pow(10, order * 3));

  // Append the corresponding abbreviation
  return roundedNumber + " " + abbreviations[order];
  // return roundedNumber + (abbreviations[order] ? " " + abbreviations[order] : "");
}

export const truncateString = (str, maxLength) => {
  if (!str) return ""; // Handle null or undefined strings
  if (str.length > maxLength) {
    return str.substring(0, maxLength) + "...";
  }
  return str;
};

// Function to format date string from "Month DD YYYY" to "YYYY-MM-DD"
export const formatDate = (dateString) => {
  const dateObj = new Date(dateString);
  const year = dateObj.getFullYear();
  let month = (dateObj.getMonth() + 1).toString().padStart(2, "0"); // Adding 1 because January is 0
  let day = dateObj.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export function formatNumber(input) {
  // Convert input to a number
  let num = parseFloat(input);

  if (isNaN(num)) {
    return 0;
  }

  // Check if the number is an integer
  if (Number.isInteger(num)) {
    return num;
  }

  // Round to 2 decimal places and convert to string
  let roundedNum = num.toFixed(2);

  // Convert to number again to remove trailing zeros
  return parseFloat(roundedNum);
}

// utils.js

export const normalizePath = (location, navigate) => {
  // Normalize the path by removing trailing slashes and clearing search and hash
  const normalizedPath = location.pathname.replace(/\/+$/, "");
  if (
    location.pathname !== normalizedPath ||
    location.search ||
    location.hash
  ) {
    navigate(normalizedPath, { replace: true });
  }
};

export const roundupValues = (value) => {
  if (typeof value !== "number" || isNaN(value)) {
    return 0; // Handle invalid values
  }
  if (value === 0) {
    return 0;
  }

  // Return 2 decimal places if less than 100, otherwise remove decimals
  return value < 100 ? Number(value.toFixed(2)) : Math.round(value);
};

// Function to get data from local storage
export const getLocalStorageItem = (key, defaultValue) => {
  const storedValue = localStorage.getItem(key);
  return storedValue ? JSON.parse(storedValue) : defaultValue;
};

// Function to set data in local storage
export const setLocalStorageItem = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const calculateComparison = (value, compValue, secondFilterLength) => {
  if (secondFilterLength === 0) return null;

  if (compValue === -1 || compValue === 0) return null;

  const comparison = formatNumber(
    ((value - compValue) / Math.abs(compValue)) * 100
  );

  return comparison === 0 ? null : parseFloat(comparison.toFixed(1));
};

export const logError = (error) => {
  console.log("ErrorBoundary Error: ", error);
};

export function secondsToFutureDate(seconds) {
  console.log('seconds time ', seconds)
  // Constants for time conversions
  const secondsInMinute = 60;
  const secondsInHour = secondsInMinute * 60;
  const secondsInDay = secondsInHour * 24;

  // Calculate the number of days from the seconds
  const days = seconds / secondsInDay;

  // Get the current date
  const currentDate = new Date();

  // Calculate the future date by adding the number of days to the current date
  currentDate.setDate(currentDate.getDate() + days);

  // Format the future date in the format YYYY-MM-DD
  const futureDate = currentDate.toISOString().split("T")[0];

  return futureDate;
}

export function formatBigNumber(number) {
  if (number < 1000) {
    return number?.toString(); // Return the same value if it's less than 1000
  }

  const abbreviations = ["", "K", "M", "B", "T"]; // Abbreviations for thousand, million, billion, etc.
  const order = Math.floor(Math.log10(number) / 3); // Determine the order of magnitude
  const scaledNumber = number / Math.pow(10, order * 3); // Scale the number to the right magnitude

  // Format the number with one decimal point if needed, remove trailing ".0"
  const formattedNumber = parseFloat(scaledNumber.toFixed(1));

  return formattedNumber + " " + abbreviations[order]; // Combine number with abbreviation
}


function parseInternationalNumber(value) {
  if (typeof value === "string") {
    // Remove commas from the string
    value = value.replace(/,/g, "");
  }
  // Convert to number
  const num = Number(value);

  // Check if it's a valid number
  return isNaN(num) ? null : num;
}

export const GetCustomFormulaValue = (row, customFormula) => {
  let replacedFormula
  // const resultValues = {}
  try {


    // Function to get column value
    const getColumnValue = (columnName) => {
      // If columnName has double underscores, replace them with spaces
      const processedColumnName = columnName.includes('__')
        ? columnName.replace(/__/g, ' ')
        : columnName;

      // Try to find the column in the row
      if (row[processedColumnName] !== undefined) {
        return row[processedColumnName];
      }

      // If not found directly, try normalizing
      const normalizedColumnName = processedColumnName.replace(/\s+/g, '');
      const foundKey = Object.keys(row).find(
        (key) => key.replace(/\s+/g, '') === normalizedColumnName
      );

      return foundKey ? row[foundKey] : 0;
    };

    // Use regex to identify tokens (numbers, column names, operators)
    const tokenRegex = /(\d+(\.\d+)?)|([a-zA-Z][a-zA-Z0-9__%]*)|([+\-*/()])/g;

    replacedFormula = customFormula.replace(tokenRegex, (match, i) => {
      // If it's an operator or number, return as is

      if (/^[+\-*/()]$/.test(match) || !isNaN(match)) {
        return match;
      }

      // Otherwise it's a column name, get its value
      const value = getColumnValue(match);
      // resultValues[match] = parseInternationalNumber(value)
      return parseInternationalNumber(value);
    });

    // Safely evaluate the formula
    const result = new Function(`return ${replacedFormula}`)();

    // Ensure numeric result
    return isNaN(result) ? 0 : roundupValues(result);
  } catch (error) {
    // console.error('customFormula resultValues :-- ', resultValues);
    console.error('customFormula Error : on ', customFormula, '\nrowValues :', replacedFormula, '\nerrorInfo : ', error);
    return 'Err!';
  }
};


export const removeDoubleUnderScore = (str) => {

  return str?.includes('__')
    ? str?.replace(/__/g, ' ')
    : str;
}