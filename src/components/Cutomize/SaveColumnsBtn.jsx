import { MdBookmarkBorder } from "react-icons/md";
import InputModal from "../Modal/InputModal";
import { useState } from "react";
import { useSelector } from "react-redux";

const SaveColumnsBtn = ({ changeColSequence }) => {

    let { views, } = useSelector(
        (state) => state.customizeColumns
    );

    const [isInputModalOpen, setIsInputModalOpen] = useState(false)
    const [errorMsg, setErrorMsg] = useState(null)


    const CloseModal = () => {
        setIsInputModalOpen(false)
    }

    const handleSaveColumnsView = (viewName) => {
        if (!viewName) return
        if (views.includes(viewName)) {
            setErrorMsg(`A view named ${viewName} already exists. Please choose a unique name.`)
            return
        } else {
            setErrorMsg(null)
        }

        changeColSequence(viewName)
        setIsInputModalOpen(false)
    }

    return (
        <>
            <button
                style={{
                    cursor: "pointer",
                    background: "#4f4a45",
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center '
                }}
                onClick={() => setIsInputModalOpen(!isInputModalOpen)}
                className="transparent-btn"
            >
                <MdBookmarkBorder size={16} />
                Save as a column preset
            </button>
            <InputModal errorMsg={errorMsg} isOpen={isInputModalOpen} onClose={CloseModal} onSubmit={handleSaveColumnsView} />
        </>
    )
}
export default SaveColumnsBtn