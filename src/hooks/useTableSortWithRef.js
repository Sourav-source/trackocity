import { useState, useMemo, useCallback } from 'react';

/**
 * Custom hook for table sorting functionality
 * @param {Array} data - The data array to be sorted
 * @param {string} defaultColumn - Default column to sort by
 * @param {string} defaultDirection - Default sort direction ('asc' or 'desc')
 * @returns {Object} - { sortedData, handleSort, sortState }
 */
export const useTableSort = (data, defaultColumn = "Spend", defaultDirection = "desc") => {
  const [sortState, setSortState] = useState({
    column: defaultColumn,
    direction: defaultDirection,
  });

  const handleSort = useCallback((column, direction) => {
    const columnName = typeof column === 'string' ? column : column.columnName;
    setSortState({
      column: columnName,
      direction: direction,
    });
  }, []);

  const sortedData = useMemo(() => {
    if (!sortState.column || !data) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortState.column];
      const bValue = b[sortState.column];

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return sortState.direction === "asc" ? -1 : 1;
      if (bValue == null) return sortState.direction === "asc" ? 1 : -1;

      if (typeof aValue === "string") {
        // For strings, use localeCompare()
        return sortState.direction === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        // For numbers, use subtraction
        return sortState.direction === "asc"
          ? aValue - bValue
          : bValue - aValue;
      }
    });
  }, [data, sortState.column, sortState.direction]);

  return {
    sortedData,
    handleSort,
    sortState,
  };
};

export const useTableSortWithRef = (data, sortingRef, sortKey) => {
  const [rerenderState, setRerenderState] = useState(null);

  const handleSort = useCallback((column, direction) => {
    const columnName = typeof column === 'string' ? column : column.columnName;
    sortingRef.current[`${sortKey}Column`] = columnName;
    sortingRef.current[`${sortKey}SortDirection`] = direction;
    
    setRerenderState({
      dir: direction,
      col: columnName,
    });
  }, [sortingRef, sortKey]);

  const sortedData = useMemo(() => {
    const column = sortingRef.current[`${sortKey}Column`];
    const direction = sortingRef.current[`${sortKey}SortDirection`];
    
    if (!column || !data) return data;

    return [...data].sort((a, b) => {
      const aValue = a[column];
      const bValue = b[column];

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return direction === "asc" ? -1 : 1;
      if (bValue == null) return direction === "asc" ? 1 : -1;

      if (typeof aValue === "string") {
        return direction === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return direction === "asc"
          ? aValue - bValue
          : bValue - aValue;
      }
    });
  }, [data, rerenderState, sortingRef, sortKey]);

  return {
    sortedData,
    handleSort,
    rerenderState,
  };
};