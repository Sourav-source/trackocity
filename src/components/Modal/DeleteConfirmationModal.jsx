import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import './ConfirmationModal.css';




// Example of these props
// ===============================
// const [isOpen, setIsOpen] = useState(false);

// const openModal = () => setIsOpen(true);
// const closeModal = () => setIsOpen(false);

// const handleDelete = () => {
//     console.log('Column deleted');
//     closeModal();
// };

// Example of these props ends here
// ===============================

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, msg, DeleteBtnText = "Yes", disabled = false }) => {
    // Only render the portal if modal is open
    if (!isOpen) return null;

    return ReactDOM.createPortal(
        <div className="confirmation-modal-overlay">
            {/* Background overlay */}
            <div className="confirmation-modal-backdrop" onClick={onClose} />

            {/* Modal content */}
            <div className="confirmation-modal-content">
                <h3 className="confirmation-modal-title">Confirm Deletion</h3>
                <p className="confirmation-modal-message">{msg}</p>

                <div className="confirmation-modal-buttons">
                    <button
                        onClick={onClose}
                        className="confirmation-cancel-button"
                        disabled={disabled}
                    >
                        No
                    </button>
                    <button
                        onClick={onConfirm}
                        className="confirmation-confirm-button"
                        disabled={disabled}
                    >
                        {DeleteBtnText}
                    </button>
                </div>
            </div>
        </div>,
        document.body // Portal target - rendering directly to the body
    );
};



export default DeleteConfirmationModal;