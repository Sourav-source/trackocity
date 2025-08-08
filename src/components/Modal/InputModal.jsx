import { useState } from 'react';
import './ConfirmationModal.css';
import ReactDOM from 'react-dom';


const InputModal = ({ isOpen, onClose, onSubmit, inputMaxLength = 15, errorMsg }) => {

    const [inputValue, setInputValue] = useState("")
    const maxCharCondition = inputValue?.length > inputMaxLength

    const handleChange = (e) => {
        const value = e.target.value
        setInputValue(value)
    }

    const handleSubmit = (inputValue) => {
        onSubmit(inputValue)
    }
    // Only render the portal if modal is open
    if (!isOpen) return null;

    return ReactDOM.createPortal(
        <div className="confirmation-modal-overlay">
            {/* Background overlay */}
            <div className="confirmation-modal-backdrop" onClick={onClose} />

            {/* Modal content */}
            <div className="confirmation-modal-content">
                <h3 className="confirmation-modal-title">Save as a column preset</h3>
                <p className="confirmation-modal-message">You can save this as Column preset </p>
                <div className='confirmation-modal-input-container'>
                    <label>Name</label>
                    <input
                        value={inputValue} onChange={handleChange} />
                    {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}
                    {maxCharCondition && <p style={{ color: 'red' }}>Too long—try being a bit more concise</p>}
                </div>

                <div className="confirmation-modal-buttons">
                    <button
                        onClick={onClose}
                        className="confirmation-cancel-button"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => handleSubmit(inputValue)}
                        className="confirmation-confirm-button"
                        disabled={maxCharCondition}
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>,
        document.body // Portal target - rendering directly to the body
    );
};



export default InputModal;