import './AdBreakdownOnTable.css'
import { FaRegChartBar } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { openAdBreakdown, openCustomerPath } from "../../redux/reducers/adbreakdownSlice";

const AdBreakdownOnTable = ({ click_id, campaign_id, data_level, name }) => {

    const dispatch = useDispatch()

    const handleClick = () => {
        if (!campaign_id || !data_level || !click_id) {
            console.log("clikdsfdsf { click_id, campaign_id, data_level } ::-", { click_id, campaign_id, data_level })
            return
        }
        const clickData = {
            showAdBreakdown: campaign_id,
            data_level: data_level,
            click_id: click_id,
            name: name
        }

        dispatch(openAdBreakdown(clickData))
    }

    const handleCustomerPath = () => {
        dispatch(openCustomerPath())
    }

    return (
        <>
            <div className="show-add-breakdown-text-empty-char">
                &nbsp;
            </div>
            <div style={{ display: "flex", flexDirection: "row", gap: "10px" }}>
            <div className="show-add-breakdown-text" onClick={handleClick}>
                <FaRegChartBar /> View Charts
            </div>
             <div className="show-add-breakdown-text" onClick={handleCustomerPath}>
                Customer Path Journey
            </div></div>
        </>
    )
}
export default AdBreakdownOnTable