import { Tooltip } from 'react-tooltip';
import './CustomizeColumnBtn.css';
import { cancelUpdatedSeq, fetchCustomizeColumnsWithViews, updateCurrentView, updateIsColumnsDropdownOpen, updateisCustomizedColumnOpened } from '../../../redux/reducers/customizeColumnsSlice';
import { useDispatch, useSelector } from 'react-redux';
import { viewFieldMap } from '../../../redux/reducers/customizeColumnsSlice'
import { updateCusomizeCols } from '../../../services/api/tableDataApis';
import { toastSetter } from '../../ToastContainer';
import { useEffect, useRef } from 'react';



const columnOptions = [
    { label: "Default", value: "default" },
    { label: "New vs Returning", value: "newVsreturning" },
    { label: "Engagement & Traffic", value: "engagementAndTraffic" },
];

const CustomizeColumnPopup = () => {

    let { isColumnsDropdownOpen, currentView, allReportingTableCols, view_Columns } = useSelector(
        (state) => state.customizeColumns
    );
    const dispatch = useDispatch()

    const ref = useRef()
    useEffect(() => {
        function handleClickOutside(event) {
            const clickedOnButton =
                event.target.closest("#customize-columns-btn");
            if (clickedOnButton) {
                return;
            }

            if (ref.current && !ref.current.contains(event.target)) {
                if (isColumnsDropdownOpen === true) {
                    dispatch(updateIsColumnsDropdownOpen(false))
                }
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isColumnsDropdownOpen, updateIsColumnsDropdownOpen, dispatch]);



    const handleSet = () => {
        dispatch(cancelUpdatedSeq())
    };

    const getColsWithSequence = (arr) => {
        if (arr && Array.isArray(arr)) {
            return arr?.map((col, i) => {
                if (col.isCustomColumn) {
                    return { ...col, seq: i + 1 }
                }
                return { field: col.field, seq: i + 1 }
            })
        }
    }

    const handleOptionChange = (e) => {
        const value = e.target.value
        if (value) {
            dispatch(updateCurrentView({ viewName: value, view_Columns }))
            const fieldsToShow = viewFieldMap[value] || [];
            const getColumns = allReportingTableCols?.filter(col => fieldsToShow.includes(col.field));
            const columnWithSeq = getColsWithSequence(getColumns)
            updateCusomizeCols(columnWithSeq, value).then(() => {
                dispatch(fetchCustomizeColumnsWithViews(value))
                handleSet()
            }).catch((errorMessage) => {
                toastSetter("error", errorMessage);
            })
        }
    };

    // Popup content as JSX
    const PopupContent = () => (
        <div className="customize-popup-container tooltip-popup-content">
            {/* Recently Used Section */}
            <div className="popup-content">
                <div className="section-title">Popular</div>

                {/* Options List */}
                <div className="options-list">
                    {columnOptions.map((option, index) => (
                        <label className="option-item" key={option.value}>
                            <input
                                type="radio"
                                name="columnOption"
                                value={option.value}
                                defaultChecked={currentView === option.value || false}
                                className="radio-input"
                                onChange={handleOptionChange}
                            />
                            <span className="option-text">{option.label}</span>
                        </label>
                    ))}
                </div>
            </div>


            {/* Customise Columns Button */}
            <div className="Customise-button-container">
                <button className="customise-button" onClick={() => dispatch(updateisCustomizedColumnOpened())}>
                    Customise Columns
                </button>
            </div>
        </div>
    );

    if (!isColumnsDropdownOpen) return null
    return (
        <div id='customize-column-tooltip-container' ref={ref}>
            <Tooltip
                anchorSelect="#customize-columns-btn"
                isOpen={isColumnsDropdownOpen}
                place="bottom-end"
                clickable={true}
                noArrow={true}
                opacity={1}
                className="columns-tooltip"
                style={{
                    padding: 0,
                    boxShadow: 'none',
                    zIndex: 1,
                    background: '#27282b',
                }}
            >
                <PopupContent />
            </Tooltip>
        </div>
    );
};

export default CustomizeColumnPopup;