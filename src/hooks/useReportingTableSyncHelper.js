import { useEffect } from "react";



function useReportingTableSyncHelper(columnConfigs) {
    useEffect(() => {
        const table1 = document.querySelector(".custom-data-table1 ");
        const table2 = document.querySelector(".custom-data-table2");

        const syncScroll = (source, target) => {
            if (target) {
                target.scrollLeft = source.scrollLeft;
            }
        };

        const handleScroll1 = () => syncScroll(table1, table2);
        const handleScroll2 = () => syncScroll(table2, table1);

        if (table1 && table2) {
            table1.addEventListener("scroll", handleScroll1);
            table2.addEventListener("scroll", handleScroll2);
        }

        return () => {
            if (table1 && table2) {
                table1.removeEventListener("scroll", handleScroll1);
                table2.removeEventListener("scroll", handleScroll2);
            }
        };
    }, [columnConfigs]);



}
export default useReportingTableSyncHelper