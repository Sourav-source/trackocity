import CustomColumnFormBuilder from "./CustomColumnFormBuilder";
import './customcolumn.css'
import { fetchCustomizeColumnsWithViews } from "../../redux/reducers/customizeColumnsSlice";
import { useDispatch, useSelector } from "react-redux";
import { v4 as uuidv4 } from 'uuid';
import { UpdateCustomColumns } from "../../services/api/tableDataApis";
import { toastSetter } from "../ToastContainer";



const CustomColumn = ({ editCustomColumn, setEditCustomColumn, modalOpen, setModalOpen }) => {
    const dispatch = useDispatch()

    let { clickedView, currentView } = useSelector(
        (state) => state.customizeColumns
    );


    // Add new custom column
    const addCustomColumn = (newColumnName, formula) => {
        if (!newColumnName || !formula) return;
        const newColumn = {
            id: uuidv4(),
            name: newColumnName,
            field: newColumnName,
            customFormula: formula,
            isCustomColumn: true,
        };
        const view_name = clickedView || currentView
        UpdateCustomColumns(newColumn).then(() => {
            dispatch(fetchCustomizeColumnsWithViews(view_name))
        })
            .catch((errorMessage) => {
                toastSetter("error", errorMessage);
            })
        setModalOpen(false);
    };

    const handleClose = () => {
        editCustomColumn ? setEditCustomColumn(false) : setModalOpen(false)
    }


    return (
        <div className="custom-col-container">
            <CustomColumnFormBuilder
                open={editCustomColumn || modalOpen}
                onClose={handleClose}
                onAddColumn={addCustomColumn}
                editCustomColumn={editCustomColumn}
            />
        </div>
    )
}

export default CustomColumn