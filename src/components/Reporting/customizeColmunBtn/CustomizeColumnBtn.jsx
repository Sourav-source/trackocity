import { customizeColumnsBtnIcons } from "../../../assets";
import { useDispatch, useSelector } from "react-redux";
import { updateIsColumnsDropdownOpen } from "../../../redux/reducers/customizeColumnsSlice";

const CustomizeColumnBtn = () => {
    const dispatch = useDispatch()
    let { isColumnsDropdownOpen } = useSelector(
        (state) => state.customizeColumns
    );

    return (
        <button
            id="customize-columns-btn"
            className="export-button"
            onClick={() => dispatch(updateIsColumnsDropdownOpen(!isColumnsDropdownOpen))}
            style={{ display: "flex", alignItems: "center", position: 'relative' }}
        >
            <img alt="icon" src={customizeColumnsBtnIcons} />
            Columns
        </button>
    );
};
export default CustomizeColumnBtn








