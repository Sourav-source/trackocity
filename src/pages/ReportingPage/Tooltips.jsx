import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { removeDoubleUnderScore } from "../../utils";

const Tooltips = ({ columnConfigs }) => {


    const sanitizeId = (id) => {
        // console.log('id ::', id.replace(/[^a-zA-Z0-9_-]/g, ""))
        return id?.replace(/[^a-zA-Z0-9_-]/g, "");
    }



    return (
        <>
            {
                columnConfigs && columnConfigs.map((col, index) => {

                    if (col?.id && (col.formula || col.isCustomColumn)) {

                        return <Tooltip
                            key={`${col.id}-${index}`}
                            // anchorSelect={`#${col.isCustomColumn ? col.customFormula.replace(/[\s+\-*/%]/g, '').toLowerCase() : col.id}`}
                            anchorSelect={col?.isCustomColumn ? `#${sanitizeId(col?.customFormula + col?.id)}` : `#${col?.id}`}
                            content={col?.isCustomColumn ? removeDoubleUnderScore(col?.customFormula) : col?.formula}
                            place="top"
                            className="tooltip"
                            style={{
                                background: "#424448", // Change background color here
                            }}
                        />
                    }
                })

            }
            <Tooltip
                anchorSelect="#export-button" // Select the button with ID 'export-button'
                content="Export Sales Report"
                place="top"
                className="tooltip"
                style={{
                    background: "#424448", // Change background color here
                    fontSize: "12px", // Adjust the font size here
                    // top: "-10px", // Adjust vertical position
                }}
            />

            <Tooltip
                anchorSelect="#tooltip-filter"
                content="Filter Products"
                place="top"
                className="tooltip"
                style={{
                    background: "#424448", // Change background color here
                    // top: "-10px", // Move tooltip up by 10px
                    fontSize: "14px",
                }}
            />
            <Tooltip
                anchorSelect="#clear-custom-formula"
                content={"Reset Custom Formula"}
                place="top"
                className="tooltip"
                style={{
                    background: "#424448", // Change background color here
                    // top: "-10px", // Move tooltip up by 10px
                    fontSize: "14px",
                    zIndex: '99999999'
                }}
            />
            <Tooltip
                anchorSelect="#custom-form-validation-info"
                place="top"
                className="tooltip"
                style={{
                    background: "#424448", // Change background color here
                    // top: "-10px", // Move tooltip up by 10px
                    fontSize: "14px",
                    zIndex: '99999999'
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', color: 'red' }}>
                    <span>Make sure you don&apos;t have any Validation</span>
                    <span>Error when you try to submit.</span>
                </div>
            </Tooltip>

            <Tooltip
                anchorSelect="#customize-columns-btn"
                content="Customize Columns"
                place="top"
                className="tooltip"
                style={{
                    background: "#424448", // Change background color here
                }}
            />


        </>
    )
}

export default Tooltips