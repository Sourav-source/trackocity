import { useEffect, useState } from "react";
import { useSelector } from "react-redux";


const useIsLeadGen = () => {
    const { currentClient } = useSelector((state) => state.agency);

    const [isLead, setIsLead] = useState(false);
    useEffect(() => {
        let isLead = localStorage.getItem("isleadgen");

        if (isLead && isLead !== "undefined") {
            let isLeadBool = JSON.parse(isLead);
            setIsLead(isLeadBool);
        }
    }, [currentClient]);
    return { isLead }
}

export default useIsLeadGen