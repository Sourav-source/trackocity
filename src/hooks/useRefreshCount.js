import { useEffect, useState } from "react";

const useRefreshCount = () => {

    const [workSpaceId, setWorkSpaceId] = useState(
        localStorage.getItem("t_workSpaceId")
    );
    const [refreshCount, setRefreshCount] = useState(
        localStorage.getItem("refreshcalled")
    );

    useEffect(() => {
        const interval = setInterval(() => {
            setWorkSpaceId(localStorage.getItem("t_workSpaceId"));
            setRefreshCount(localStorage.getItem("refreshcalled"));
        }, 1000); // Polling interval for localStorage updates

        return () => clearInterval(interval);
    }, []);

    return { refreshCount, workSpaceId }
}
export default useRefreshCount