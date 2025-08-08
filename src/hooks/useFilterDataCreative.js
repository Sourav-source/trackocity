// 1. First, fix the filter function
const useFilterDataCreative = () => {
  const filteredData = (data, searchTerm, category, source) => {
    if (!data || !Array.isArray(data)) return [];

    // For Facebook - only apply category filter
    if (source === "facebook") {
      return data.filter(item => {
        if (category === "all") return true;
        if (category === "video") return item.adtype === "VIDEO";
        if (category === "share") return item.adtype === "SHARE";
        return true;
      });
    }

    // For other sources - apply both filters
    return data.filter(item => {
      const matchesSearch = searchTerm.length === 0 || 
        item.creativename?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = category === "all" || 
        (category === "video" && item.adtype === "VIDEO") || 
        (category === "share" && item.adtype === "SHARE");

      return matchesSearch && matchesCategory;
    });
  };

  return { filteredData };
};

export default useFilterDataCreative;