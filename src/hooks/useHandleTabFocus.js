import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchGraphData } from "../redux/reducers/graphDataSlice";
import { fetchTableData } from "../redux/reducers/tableDataSlice";

const useHandleTabFocus = () => {
    const dispatch = useDispatch();
    const graphData = useSelector((state) => state?.graphData);
    const { date } = useSelector((state) => state.date);
    const table = useSelector((state) => state.table);
    const { selectedTableProducts } = useSelector((state) => state.table);
    const { attribute } = useSelector((state) => state.attribute);
    const { trafficSource } = useSelector((state) => state.trafficSource);



    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                // Fetch graph data if not available
                if (!graphData?.data) {
                    dispatch(
                        fetchGraphData({
                            startdate: date[0],
                            enddate: date[1],
                        })
                    );
                }

                // Fetch table data if not available
                if (!table?.tableData) {
                    dispatch(
                        fetchTableData({
                            startdate: date[0],
                            enddate: date[1],
                            attribute,
                            trafficSource,
                            product: selectedTableProducts?.value || null,
                        })
                    );
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [
        dispatch,
        graphData?.data,
        table?.tableData,
        date,
        attribute,
        trafficSource,
        selectedTableProducts,
    ]);
    return null;
};

export default useHandleTabFocus;