import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import DataTable from "react-data-table-component";
import "./styles.css";
import {
  DatePicker,
  ReportDetailsLoader,
} from "../../components";
import { useDispatch, useSelector } from "react-redux";
import { setDashDate } from "../../redux/reducers/dateSlice";
import { getdemographicData } from "../../services/api/demographicApis";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  setAllRegions,
  setSelectedRegion,
  setTrafficSourceMap,
} from "../../redux/reducers/trafficSourceSlice";
import { fetchLinkedInAccounts } from "../../redux/reducers/linkedInAccountSlice";
import { fetchGoogleAdAccounts } from "../../redux/reducers/googleAdAccountsSlice";
import Chart from "react-apexcharts";
import Select from "react-select";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import FeatureAccessHoc from "../../components/FeatureAccess/FeatureAccessHoc";
import _ from "lodash";
import Header from "../../components/CommonPageHeader/Header";
import CommonTableDropdown from "../../components/CommonTableDropdown";

// Constants outside component to prevent recreation on each render
const COUNTRY_CENTROIDS = {
  "United States": { coordinates: [-98.5, 39.8], zoom: 4 },
  India: { coordinates: [78.9, 20.5], zoom: 4 },
};

const GEO_URLS = {
  world:
    "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson",
  india:
    "https://raw.githubusercontent.com/geohacker/india/master/state/india_telengana.geojson",
  us: "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json",
};

const FALLBACK_GEOJSON = {
  type: "FeatureCollection",
  features: [],
};

const MAX_MAP_RETRIES = 3;

const COLUMNS = {
  firstTable: [
    { name: "Region", selector: (row) => row.region, sortable: true },
    { name: "Traffic", selector: (row) => row.traffic, sortable: true },
    {
      name: "Traffic Percentage",
      selector: (row) => row.traffic2,
      sortable: true,
    },
  ],
  secondTable: [
    { name: "Country", selector: (row) => row.country, sortable: true },
    { name: "Region", selector: (row) => row.region, sortable: true },
    { name: "Traffic", selector: (row) => row.traffic, sortable: true },
    {
      name: "Traffic %",
      selector: (row) => row.trafficPercent,
      sortable: true,
    },
    { name: "Spend", selector: (row) => row.spend, sortable: true },
    { name: "Sales", selector: (row) => row.sales, sortable: true },
    { name: "CPA", selector: (row) => row.cpa, sortable: true },
    { name: "CR%", selector: (row) => row.cr, sortable: true },
  ],
  otherData: [
    { name: "Region", selector: (row) => row.region, sortable: true },
    { name: "Source", selector: (row) => row.sources, sortable: true },
    { name: "Traffic", selector: (row) => row.traffic, sortable: true },
    {
      name: "Traffic %",
      selector: (row) => row.trafficPercentage,
      sortable: true,
    },
  ],
  aovData: [
    { name: "Region", selector: (row) => row.region, sortable: true },
    { name: "Source", selector: (row) => row.sources, sortable: true },
    { name: "Sales", selector: (row) => row.orders, sortable: true },
    { name: "CPA", selector: (row) => row.cpa, sortable: true },
  ],
};

const TABLE_CUSTOM_STYLES = {
  headCells: {
    style: {
      backgroundColor: "#333",
      color: "#FFD700",
      fontWeight: "bold",
      // justifyContent: "center", // Center header text horizontally
    },
  },
  cells: {
    style: {
      backgroundColor: "#222",
      color: "#FFF",
      paddingLeft: "12px", // Add left padding
      paddingRight: "12px", // Add right padding
      // justifyContent: "center", // Align text horizontally in cells
    },
  },
  rows: {
    style: {
      borderRadius: "0 !important",
    },
  },
  pagination: {
    style: {
      backgroundColor: "#333",
      color: "white",
    },
  },
  table: {
    style: {
      borderRadius: "0 !important",
    },
  },
  tableWrapper: {
    style: {
      borderRadius: "0 !important",
    },
  },
};

const CHART_COLORS = {
  google: "#c7cb00",
  facebook: "#ff7b00",
  other: "#fff",
};

const CustomLegend = React.memo(({ traffics }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "1rem",
      marginBottom: "2rem",
      marginRight: "1.75rem",
      marginTop: "1.25rem",
    }}
  >
    {Object.entries(CHART_COLORS).map(([key, color]) => (
      <div
        key={key}
        style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
      >
        <div
          style={{ width: "12px", height: "12px", backgroundColor: color }}
        />
        <span style={{ color: "white", fontSize: "0.875rem" }}>
          {key.charAt(0).toUpperCase() + key.slice(1)}{" "}
          {traffics?.[`${key}Percentage`] || 0}%
        </span>
      </div>
    ))}
  </div>
));

const MemoizedDataTable = React.memo(({ columns, data, ...props }) => (
  <DataTable
    columns={columns}
    data={data}
    pagination
    customStyles={TABLE_CUSTOM_STYLES}
    {...props}
  />
));

const ReportingMap = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // State variables
  const [position, setPosition] = useState({ coordinates: [0, 0], zoom: 1 });
  const [linkedinTraffic, setLinkedinTraffic] = useState(false);
  const [googleTraffic, setGoogleTraffic] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDates, setSelectedDates] = useState([]);
  const [isPopupOpen, setPopupOpen] = useState(false);
  const [geoData, setGeoData] = useState({
    world: null,
    india: null,
    us: null,
  });
  const [retryCount, setRetryCount] = useState(0);

  // Selectors
  const { linkedInAccounts } = useSelector((state) => state.linkedIn);
  const { googleAdAccounts } = useSelector((state) => state.googleAdAccounts);
  const { allTrafficeSource, trafficSourceMap, selectedRegion, allRegions } =
    useSelector((state) => state.trafficSource);
  const { dashdate } = useSelector((state) => state.date);

  // Load geography data with retry logic
  const loadGeoData = useCallback(async () => {
    try {
      const responses = await Promise.all(
        Object.entries(GEO_URLS).map(async ([key, url]) => {
          const response = await fetch(url);
          if (!response.ok) throw new Error(`Failed to load ${key} map data`);
          return { key, data: await response.json() };
        })
      );

      const newGeoData = responses.reduce((acc, { key, data }) => {
        acc[key] = data;
        return acc;
      }, {});

      setGeoData(newGeoData);
    } catch (err) {
      console.error("Error loading map data:", err);
      if (retryCount < MAX_MAP_RETRIES) {
        setRetryCount(retryCount + 1);
        setTimeout(loadGeoData, 1000 * Math.pow(2, retryCount)); // Exponential backoff
      } else {
        setGeoData({
          world: FALLBACK_GEOJSON,
          india: FALLBACK_GEOJSON,
          us: FALLBACK_GEOJSON,
        });
        setError("Failed to load map data after multiple attempts");
      }
    }
  }, [retryCount]);

  useEffect(() => {
    loadGeoData();
  }, [loadGeoData]);

  const handleCountryClick = useCallback((val) => {
    if (COUNTRY_CENTROIDS[val]) {
      setPosition({
        coordinates: COUNTRY_CENTROIDS[val].coordinates,
        zoom: COUNTRY_CENTROIDS[val].zoom,
      });
    }
  }, []);

  const handleMapInteraction = useCallback(() => {
    if (position.zoom !== 1) {
      setPosition({ coordinates: [0, 0], zoom: 1 });
    }
  }, [position.zoom]);

  const handleTrafficChange = useCallback(
    (event) => {
      const selectedOption = event.target.value;
      dispatch(
        setTrafficSourceMap(selectedOption === "All" ? null : selectedOption)
      );
    },
    [dispatch]
  );

  const regionOptions = useMemo(
    () => [
      ...(allRegions || []).map((region) => ({ value: region, label: region })),
    ],
    [allRegions]
  );

  const handleRegionChange = useCallback(
    (selectedOption) => {
      dispatch(setSelectedRegion(selectedOption?.value || "All"));
    },
    [dispatch]
  );

  const customRegionStyles = {
    control: (base) => ({
      ...base,
      backgroundColor: "transparent",
      color: "#fff",
      border: "1px solid #d5d900",
      fontFamily: "Lato",
      fontSize: "16px",
      fontWeight: "500",
      width: "250px",
      height: "35px",
      borderRadius: "4px",
      boxShadow: "none",
      "&:hover": {
        border: "1px solid #d5d900",
      },
    }),
    singleValue: (base) => ({
      ...base,
      color: "#fff",
    }),
    menu: (base) => ({
      ...base,
      width: "250px",
    }),
    option: (base, { isFocused }) => ({
      ...base,
      backgroundColor: isFocused ? "#4d4e51" : "transparent",
      color: isFocused ? "#fff" : "#424448",
      padding: "8px",
      cursor: "pointer",
    }),
  };

  const openPopup = useCallback(() => setPopupOpen(true), []);
  const closePopup = useCallback(() => setPopupOpen(false), []);
  const updateSelectedDates = useCallback(
    (dates) => {
      setSelectedDates(dates);
      closePopup();
    },
    [closePopup]
  );
  const cancelSelectedDates = useCallback(() => setSelectedDates([]), []);

  useEffect(() => {
    dispatch(fetchLinkedInAccounts());
    dispatch(fetchGoogleAdAccounts());
  }, [dispatch]);

  useEffect(() => {
    setLinkedinTraffic(linkedInAccounts?.accounts?.length > 0 || false);
    setGoogleTraffic(googleAdAccounts?.accounts?.length > 0 || false);
  }, [linkedInAccounts, googleAdAccounts]);

  const processDataByRegion = (data, selectedSource, selectedRegion) => {
    if (!data || !Array.isArray(data)) return { allData: [], otherData: [] };

    // First filter by source if specified
    let sourceFilteredData = data;
    if (selectedSource && selectedSource !== "All") {
      sourceFilteredData = data.filter(
        (item) => item.adsource === selectedSource
      );
    }

    // Then filter by region if specified
    let filteredData = sourceFilteredData;
    if (selectedRegion && selectedRegion !== "All") {
      filteredData = sourceFilteredData.filter(
        (item) => item.region === selectedRegion
      );
    }

    // Calculate total traffic for percentage calculations based on the source-filtered data
    const totalTrafficAll = sourceFilteredData.reduce(
      (sum, item) => sum + (Number(item.traffic) || 0),
      0
    );

    const aggregatedMap = new Map();

    filteredData.forEach((item) => {
      const key = `${item.country}-${item.region}`;

      if (!aggregatedMap.has(key)) {
        aggregatedMap.set(key, {
          country: item.country,
          region: item.region,
          impression: 0,
          spend: 0,
          traffic: 0,
          sources: new Set(),
          orders: 0,
          cr: 0,
          aov: 0,
          cpa: 0,
        });
      }

      const entry = aggregatedMap.get(key);
      entry.impression += Number(item.impresion || 0);
      entry.spend += Number(item.spend || 0);
      entry.traffic += Number(item.traffic || 0);
      entry.orders += Number(item.orders || 0);

      // For CR, we'll recalculate after aggregation
      if (item.adsource) {
        entry.sources.add(item.adsource);
      }
    });

    const allData = Array.from(aggregatedMap.values()).map((entry) => {
      // Calculate CR after aggregation
      const cr =
        entry.orders > 0 && entry.traffic > 0
          ? (entry.orders * 100) / entry.traffic
          : 0;

      const cpa =
        entry.spend > 0 && entry.orders > 0 ? entry.spend / entry.orders : 0;

      return {
        country: entry.country,
        region: entry.region,
        impression: String(entry.impression),
        spend: entry.spend.toFixed(2),
        traffic: String(entry.traffic),
        trafficPercentage:
          totalTrafficAll > 0
            ? ((entry.traffic * 100) / totalTrafficAll).toFixed(2)
            : "0.00",
        sources: Array.from(entry.sources),
        cr: cr.toFixed(2),
        orders: entry.orders,
        cpa: cpa.toFixed(2),
      };
    });

    const otherData = filteredData.map((entry) => ({
      region: entry.region,
      traffic: entry.traffic,
      trafficPercentage:
        totalTrafficAll > 0
          ? ((Number(entry.traffic) * 100) / totalTrafficAll).toFixed(2)
          : "0.00",
      sources: entry.adsource,
      orders: entry.orders,
      aov: entry.aov,
      cpa: entry.spend > 0 && entry.orders > 0 ? entry.spend / entry.orders : 0,
    }));

    return { allData, otherData };
  };

  // Update the useQuery logic to ensure proper caching behavior
  const { data: demographicData, isFetching } = useQuery({
    queryKey: ["demographicData", dashdate, trafficSourceMap, selectedRegion],
    queryFn: async () => {
      // First, invalidate stale queries with different params
      queryClient.removeQueries({
        queryKey: ["demographicData"],
        exact: false,
        predicate: (query) => {
          const [key, dates, traffic, region] = query.queryKey;
          return (
            key === "demographicData" &&
            (JSON.stringify(dates) !== JSON.stringify(dashdate) ||
              JSON.stringify(traffic) !== JSON.stringify(trafficSourceMap) ||
              JSON.stringify(region) !== JSON.stringify(selectedRegion))
          );
        },
      });

      const response = await getdemographicData({
        startdate: dashdate[0],
        enddate: dashdate[1],
      });

      if (response?.data && Array.isArray(response?.data)) {
        const uniqueRegions = [
          "All",
          ...new Set(response?.data.map((item) => item.region)),
        ].filter(Boolean);
        dispatch(setAllRegions(uniqueRegions));
      }

      return processDataByRegion(
        response?.data,
        trafficSourceMap,
        selectedRegion
      );
    },
    staleTime: 1000 * 60 * 15, // 15 minutes
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    onError: (error) =>
      setError(error.response?.data?.message || error.message || "Failed"),
  });

  const dataThirdTable = useMemo(() => {
    // Use the existing data instead of trying to call the API again
    // This ensures we're working with data that's already loaded

    // If no data is available, return empty array
    if (
      !demographicData ||
      !demographicData.otherData ||
      !Array.isArray(demographicData.otherData)
    ) {
      return [];
    }

    // First, get all data from the API response that's already loaded
    const rawData = [...demographicData.otherData];

    // Check if we actually have data
    if (rawData.length === 0) {
      return [];
    }

    // Calculate total traffic for percentage calculations
    const totalTraffic = rawData.reduce(
      (sum, item) => sum + (Number(item.traffic) || 0),
      0
    );

    // Sort by traffic (highest first)
    const sortedByTraffic = rawData.sort(
      (a, b) => Number(b.traffic) - Number(a.traffic)
    );

    // Group by region-source combination
    const groupedByRegionSource = {};

    sortedByTraffic.forEach((item) => {
      // Skip items with no region or sources
      if (!item.region || !item.sources) return;

      const key = `${item.region}-${item.sources}`;

      if (!groupedByRegionSource[key]) {
        groupedByRegionSource[key] = {
          region: item.region,
          sources: item.sources, // Match column naming (sources instead of source)
          orders: 0,
          traffic: 0,
          spend: 0,
          cpa: 0,
          trafficPercentage: 0,
        };
      }

      // Combine the values - ensure we use || 0 to prevent NaN
      const itemOrders = Number(item.orders) || 0;
      groupedByRegionSource[key].orders += itemOrders;
      groupedByRegionSource[key].traffic += Number(item.traffic) || 0;

      // For CPA calculation, we need to track total spend as well
      // Derive spend from CPA * orders, or use the spend property if available
      let itemSpend = 0;
      if (typeof item.spend === "number" || typeof item.spend === "string") {
        itemSpend = Number(item.spend) || 0;
      } else if (Number(item.cpa) && itemOrders) {
        itemSpend = Number(item.cpa) * itemOrders;
      }
      groupedByRegionSource[key].spend += itemSpend;
    });

    // Calculate final CPA and traffic percentage for each group and convert to proper numbers
    Object.values(groupedByRegionSource).forEach((group) => {
      // Calculate values first as raw numbers
      const cpaValue = group.orders > 0 ? group.spend / group.orders : 0;
      const trafficPercentValue =
        totalTraffic > 0 ? (group.traffic * 100) / totalTraffic : 0;

      // Store as numeric values (not strings) - formatted to 2 decimal places but kept as numbers
      group.cpa = Number(cpaValue.toFixed(2));
      group.trafficPercentage = Number(trafficPercentValue.toFixed(2));
    });

    // Convert to array and sort by traffic
    const combinedData = Object.values(groupedByRegionSource).sort(
      (a, b) => b.traffic - a.traffic
    );

    // Take top 10 or less if not enough data
    const result = combinedData.slice(0, 10);

    // Debug output to console (remove in production)
    console.log("Third Data Table Generated:", result);

    return result;
  }, [demographicData]);

  // Updated function to calculate source percentages correctly
  const calculateSourcePercentage = (data) => {
    if (!data || !Array.isArray(data)) {
      return {
        googlePercentage: "0.00",
        facebookPercentage: "0.00",
        otherPercentage: "0.00",
      };
    }

    let totalTraffic = 0;
    let googleTraffic = 0;
    let facebookTraffic = 0;

    data.forEach((item) => {
      const traffic = Number(item.traffic) || 0;
      totalTraffic += traffic;

      // Check if sources is an array or a string
      const sourceValue = Array.isArray(item.sources)
        ? item.sources.includes("Google")
          ? "Google"
          : item.sources.includes("Facebook")
            ? "Facebook"
            : ""
        : item.sources;

      if (sourceValue === "Google") {
        googleTraffic += traffic;
      } else if (sourceValue === "Facebook") {
        facebookTraffic += traffic;
      }
    });

    const googlePercentage =
      totalTraffic > 0
        ? ((googleTraffic * 100) / totalTraffic).toFixed(2)
        : "0.00";
    const facebookPercentage =
      totalTraffic > 0
        ? ((facebookTraffic * 100) / totalTraffic).toFixed(2)
        : "0.00";
    const otherPercentage = (
      100 -
      (parseFloat(googlePercentage) + parseFloat(facebookPercentage))
    ).toFixed(2);

    return { googlePercentage, facebookPercentage, otherPercentage };
  };

  const processMapColors = (data) => {
    if (!data || !Array.isArray(data) || data.length === 0) return [];

    const trafficValues = data.map((item) => Number(item.traffic) || 0);
    const minTraffic = Math.min(...trafficValues);
    const maxTraffic = Math.max(...trafficValues);
    const range = maxTraffic - minTraffic || 1;

    const thresholds = [1, 2, 3, 4].map(
      (factor) => minTraffic + (factor * range) / 5
    );

    const colorScale = [
      "hsl(40, 100%, 50%)",
      "hsl(32, 100%, 50%)",
      "hsl(24, 100%, 50%)",
      "hsl(16, 100%, 50%)",
      "hsl(8, 100%, 50%)",
    ];

    const getColorForTraffic = (traffic) => {
      if (traffic <= thresholds[0]) return colorScale[0];
      if (traffic <= thresholds[1]) return colorScale[1];
      if (traffic <= thresholds[2]) return colorScale[2];
      if (traffic <= thresholds[3]) return colorScale[3];
      return colorScale[4];
    };

    return data.map((item) => ({
      region: item.region,
      traffic: item.traffic,
      color: getColorForTraffic(Number(item.traffic)),
    }));
  };

  const { allData = [], otherData = [] } = demographicData || {};
  const colors = useMemo(() => processMapColors(allData), [allData]);
  const traffics = useMemo(
    () => calculateSourcePercentage(otherData),
    [otherData]
  );

  // Memoized computation for top10Data with proper sorting
  const { top10Data, top15Data, top10OtherData, summedData } = useMemo(() => {
    if (!allData || !otherData) {
      return {
        top10Data: [],
        top15Data: [],
        top10OtherData: [],
        summedData: [],
      };
    }

    const sortedData = [...allData].sort(
      (a, b) => Number(b.traffic) - Number(a.traffic)
    );
    const sortedOtherData = [...otherData].sort(
      (a, b) => Number(b.traffic) - Number(a.traffic)
    );

    // Get top 10 data (your existing code)
    const top10Data = sortedData.slice(0, 10);
    const top15Data = sortedData.slice(0, 15);
    const top10OtherData = sortedOtherData.slice(0, 10);

    // NEW CODE: Group top10OtherData by region and sources using lodash
    const grouped = _.groupBy(
      top10OtherData,
      (item) => `${item.region}-${item.sources}`
    );

    // Process each group to sum up values
    const summedData = Object.entries(grouped).map(([key, items]) => {
      const [region, sources] = key.split("-");

      // Sum up numeric values and handle non-numeric values
      const summedItem = {
        region,
        sources,
        traffic: "0", // Keeping as string as per original data
        trafficPercentage: "0.00", // Keeping as string as per original data
        orders: _.sumBy(items, "orders"),
        // For AOV, calculate weighted average based on orders
        aov:
          _.sumBy(items, (item) => {
            const aovValue = parseFloat(item.aov) || 0;
            return aovValue * item.orders;
          }) / _.sumBy(items, "orders") || 0,
        cpa: _.sumBy(items, "cpa"),
      };

      return summedItem;
    });

    return { top10Data, top15Data, top10OtherData, summedData };
  }, [allData, otherData]);

  // Update the data transformation for the tables
  const dataFirstTable = useMemo(
    () =>
      top15Data.map((item) => ({
        region: item.region,
        traffic: Number(item.traffic),
        traffic2: Number(item.trafficPercentage),
      })),
    [top15Data]
  );

  const dataSecondTable = useMemo(
    () =>
      top10Data.map((item) => ({
        country: item.country,
        region: item.region,
        traffic: Number(item.traffic),
        trafficPercent: Number(item.trafficPercentage),
        spend: Number(item.spend),
        sales: item.orders, // Make sure this is consistent
        cr: item.cr,
        cpa: Number(item.cpa),
      })),
    [top10Data]
  );

  const chartStyle = useMemo(
    () => ({
      background: `conic-gradient(
        ${CHART_COLORS.google} 0% ${traffics.googlePercentage}%, 
        ${CHART_COLORS.facebook} ${traffics.googlePercentage}% ${(
          parseFloat(traffics.googlePercentage) +
          parseFloat(traffics.facebookPercentage)
        ).toFixed(2)}%, 
        ${CHART_COLORS.other} ${(
          parseFloat(traffics.googlePercentage) +
          parseFloat(traffics.facebookPercentage)
        ).toFixed(2)}% 100%
      )`,
      margin: "0 auto",
    }),
    [traffics]
  );

  const processedPieData = useMemo(() => {
    // Create data directly from dataThirdTable without combining regions
    const pieData = dataThirdTable.map(({ region, trafficPercentage }) => ({
      region,
      trafficPercentage,
    }));

    // Calculate total percentage of the selected top entries
    const totalPercentage = pieData.reduce(
      (sum, item) => sum + item.trafficPercentage,
      0
    );

    // If the total is less than 100%, add an "Other" category
    if (totalPercentage < 100) {
      pieData.push({
        region: "Other",
        trafficPercentage: Number((100 - totalPercentage).toFixed(2)),
      });
    }

    // Return the processed pie data
    return pieData;
  }, [dataThirdTable]);

  // console.log(top10Data, top10OtherData, "***");

  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "pie",
      },
      labels: processedPieData.map((item) => item.region),
      legend: {
        position: "top",
        horizontalAlign: "left",
        labels: {
          colors: "#fff",
          useSeriesColors: false,
        },
        markers: {
          shape: "square",
        },
      },
    }),
    [processedPieData]
  );

  const pieChartSeries = useMemo(
    () => processedPieData.map((item) => item.trafficPercentage),
    [processedPieData]
  );

  // Memoized components that use colors
  const WorldGeographies = useMemo(
    () => () =>
    (
      <Geographies geography={geoData.world || FALLBACK_GEOJSON}>
        {({ geographies }) =>
          geographies.map((geo) => (
            <Geography
              key={geo.rsmKey}
              geography={geo}
              fill="#ccc"
              className="country"
              style={{
                default: {
                  stroke: "#000000",
                  strokeWidth: 0.2,
                  outline: "none",
                },
              }}
            />
          ))
        }
      </Geographies>
    ),
    [geoData.world]
  );

  const IndiaGeographies = useMemo(
    () => () =>
    (
      <Geographies geography={geoData.india || FALLBACK_GEOJSON}>
        {({ geographies }) =>
          geographies.map((geo) => {
            const regionName = geo.properties.NAME_1;
            const regionData = colors.find(
              (item) => item.region === regionName
            );
            const fillColor = regionData ? regionData.color : "#ccc";
            return (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                onClick={() => handleCountryClick("India")}
                fill={fillColor}
                style={{
                  default: {
                    stroke: "#000000",
                    strokeWidth: 0.2,
                    outline: "none",
                  },
                }}
              />
            );
          })
        }
      </Geographies>
    ),
    [geoData.india, colors, handleCountryClick]
  );

  const UsGeographies = useMemo(
    () => () =>
    (
      <Geographies geography={geoData.us || FALLBACK_GEOJSON}>
        {({ geographies }) =>
          geographies.map((geo) => {
            const regionName = geo.properties.name;
            const regionData = colors.find(
              (item) => item.region === regionName
            );
            const fillColor = regionData ? regionData.color : "#ccc";
            return (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                onClick={() => handleCountryClick("United States")}
                fill={fillColor}
                style={{
                  default: {
                    stroke: "#000000",
                    strokeWidth: 0.2,
                    outline: "none",
                  },
                }}
              />
            );
          })
        }
      </Geographies>
    ),
    [geoData.us, colors, handleCountryClick]
  );

  const getTrafficSourceMapOptions = (
    googleTraffic,
    linkedinTraffic,
    allTrafficeSource
  ) => {
    // Base options that are always present
    const baseOptions = [
      { value: "All", label: "All" },
      { value: "Facebook", label: "Facebook" },
    ];

    // Conditional options
    const conditionalOptions = [];

    if (googleTraffic) {
      conditionalOptions.push({ value: "Google", label: "Google" });
    }

    if (linkedinTraffic) {
      conditionalOptions.push({ value: "LinkedIn", label: "LinkedIn" });
    }

    // Dynamic options from allTrafficeSource array
    const dynamicOptions =
      allTrafficeSource?.map((source) => ({
        value: source,
        label: source,
      })) || [];

    // Get all existing values to avoid duplicates
    const existingValues = [...baseOptions, ...conditionalOptions].map(
      (option) => option.value
    );
    const uniqueDynamicOptions = dynamicOptions.filter(
      (option) => !existingValues.includes(option.value)
    );

    // Combine all options
    return [...baseOptions, ...conditionalOptions, ...uniqueDynamicOptions];
  };

  return (
    <div className="dashboard-container">

      <div className="reporting-map-header-section" >
        {/* <span
          className="header-start-section"
          style={{ marginTop: "10px", marginBottom: "20px" }}
        >
          <h1
            style={{
              marginTop: "0px",
            }}
          >
            Dashboard
          </h1>
          <div className="drop-down-css" style={{ marginTop: "5px" }}>
            <DropDownComp />
          </div>
          <div
            className="header-end-section"
            style={{ marginRight: "60px", gap: "35px", marginTop: "0px" }}
          >
            <RefreshComp marginRight="18px" />
            <ProfileDropDown />
          </div>
        </span> */}


        <Header title={"Demographic"} />

        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            padding: "10px 0",
            justifyContent: "space-around",
            left: "-33px",
            position: "relative",
            margin: "0 auto",
          }}
        >
          <div className="multi-date-selected" style={{ width: "auto" }}>
            <DatePicker
              openPopup={openPopup}
              date={dashdate}
              selectedDates={selectedDates}
              isPopupOpen={isPopupOpen}
              closePopup={closePopup}
              updateSelectedDates={updateSelectedDates}
              cancelSelectedDates={cancelSelectedDates}
              setDate={setDashDate}
            />
          </div>

          <CommonTableDropdown
            label="Traffic Source"
            options={getTrafficSourceMapOptions(
              googleTraffic,
              linkedinTraffic,
              allTrafficeSource
            )}
            selectedValue={trafficSourceMap || "All"}
            onChange={handleTrafficChange}
            className="select-box-value-trafficSource"
            style={{
              border: "1px solid #d5d900",
              borderRadius: "4px",
              height: "35px",
            }}
            labelStyle={{
              whiteSpace: "nowrap",
              display: "inline-block",
            }}
            wrapperStyle={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <label className="label-name">Regions</label>
            <Select
              value={
                regionOptions.find(
                  (option) => option.value === selectedRegion
                ) || null
              }
              onChange={handleRegionChange}
              options={regionOptions}
              classNamePrefix="custom-select"
              isSearchable
              styles={customRegionStyles}
              isClearable={selectedRegion !== "All"}
              isDisabled={false}
            />
          </div>
        </span>
      </div>

      <div className="reporting-map-layout" style={{ marginTop: "75px" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "95%",
            backgroundColor: "#181818",
            padding: "20px",
            borderRadius: "10px",
          }}
        >
          <h2 className="map-title">
            Demographic Distribution{" "}
            {/* <span
              style={{ fontSize: "12px", fontWeight: "bold", color: "#d5d900" }}
            >
              ( Beta )
            </span> */}
          </h2>
          <p
            style={{ fontSize: "12px", fontWeight: "bold", marginTop: "-15px" }}
          >
            ( USA and India )
          </p>
          <div className="reporting-map-content">
            <div className="map-section">
              <div className="legend">
                <span
                  style={{
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#fff",
                    margin: "4px -15px 0 5px",
                  }}
                >
                  Min
                </span>
                {[1, 2, 3, 4, 5].map((val) => (
                  <div key={val} className="legend-box">
                    {val}
                  </div>
                ))}
                <span
                  style={{
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#fff",
                    margin: "4px 5px 0 -15px",
                  }}
                >
                  Max
                </span>
              </div>
              {isFetching ? (
                <div
                  style={{
                    height: "400px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <SkeletonTheme
                    duration={2}
                    baseColor="#202020"
                    highlightColor="rgba(180, 180, 180, 0.2)"
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Skeleton
                        width={500}
                        height={300}
                        style={{ minWidth: "100%" }}
                      />
                    </div>
                  </SkeletonTheme>
                </div>
              ) : (
                <ComposableMap
                  projectionConfig={{ scale: 200 }}
                  width={1000}
                  height={500}
                  style={{
                    width: "100%",
                    height: "auto",
                  }}
                >
                  <ZoomableGroup
                    zoom={position.zoom}
                    center={position.coordinates}
                    onClick={handleMapInteraction}
                    filterZoomEvent={(evt) =>
                      evt.type === "wheel" ? false : true
                    }
                  >
                    <WorldGeographies />
                    <IndiaGeographies />
                    <UsGeographies />
                  </ZoomableGroup>
                </ComposableMap>
              )}
            </div>

            <div className="datatable-section" style={{ margin: "0 0 auto 0" }}>
              {isFetching ? (
                <>
                  <ReportDetailsLoader />
                  <ReportDetailsLoader />
                </>
              ) : (
                <MemoizedDataTable
                  columns={COLUMNS.firstTable}
                  data={dataFirstTable}
                  paginationPerPage={15}
                  paginationRowsPerPageOptions={[15]}
                />
              )}
            </div>
          </div>
        </div>

        <div className="second-datatable-section">
          {isFetching ? (
            <>
              <ReportDetailsLoader />
              <ReportDetailsLoader />
              <ReportDetailsLoader />
            </>
          ) : (
            <MemoizedDataTable
              columns={COLUMNS.secondTable}
              data={dataSecondTable}
            />
          )}
        </div>

        <div className="traffic-dashboard-other">
          <h2 className="map-title">Traffic Distribution By Source</h2>
          <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
            <div className="chart-section">
              <CustomLegend traffics={traffics} />
              {isFetching ? (
                <SkeletonTheme
                  duration={2}
                  baseColor="#202020"
                  highlightColor="rgba(180, 180, 180, 0.2)"
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Skeleton circle={true} height={300} width={300} />
                  </div>
                </SkeletonTheme>
              ) : (
                <div className="chart-outline" style={chartStyle}>
                  <div className="chart-inner">
                    <div
                      className="chart-text"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "20px",
                      }}
                    >
                      <div>
                        <p style={{ fontSize: "1rem", fontWeight: "bold" }}>
                          Traffic Sources
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="table-section">
              <p
                style={{
                  margin: "10px 0",
                  fontSize: "1rem",
                  fontWeight: "bold",
                }}
              >
                Top Source Traffic
              </p>
              {isFetching ? (
                <>
                  <ReportDetailsLoader />
                  <ReportDetailsLoader />
                  <ReportDetailsLoader />
                </>
              ) : (
                <MemoizedDataTable
                  columns={COLUMNS.aovData}
                  data={dataThirdTable}
                  paginationPerPage={5}
                  paginationRowsPerPageOptions={[5, 10]}
                  theme="dark"
                />
              )}
            </div>
          </div>
        </div>

        <div className="traffic-dashboard-other">
          <h2 className="map-title">Sales Distribution By Region</h2>
          <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
            <div className="table-section">
              {isFetching ? (
                <>
                  <ReportDetailsLoader />
                  <ReportDetailsLoader />
                  <ReportDetailsLoader />
                </>
              ) : (
                <MemoizedDataTable
                  columns={COLUMNS.otherData}
                  data={dataThirdTable}
                  paginationPerPage={5}
                  paginationRowsPerPageOptions={[5, 10]}
                  theme="dark"
                />
              )}
            </div>

            <div className="chart-section">
              {isFetching ? (
                <div
                  style={{
                    height: "400px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <SkeletonTheme
                    duration={2}
                    baseColor="#202020"
                    highlightColor="rgba(180, 180, 180, 0.2)"
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Skeleton circle={true} height={300} width={300} />
                    </div>
                  </SkeletonTheme>
                </div>
              ) : (
                <Chart
                  options={chartOptions}
                  series={pieChartSeries}
                  type="pie"
                  width="100%"
                  height="400px"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// for checking if user plan has access to this page or not
const CheckFeatureAccess = FeatureAccessHoc(
  ReportingMap,
  "DASHBOARD_DEMOGRAPHICS"
);

export default CheckFeatureAccess;
