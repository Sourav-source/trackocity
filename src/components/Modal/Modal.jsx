import React from "react";
import { IoMdClose } from "react-icons/io";
import "./modal.css";

const Modal = ({ isOpen, onClose, children, 
  zIndex, height, minHeight
 }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container" style={{ height: height }}>
        <button
          className="modal-close"
          onClick={onClose}
          style={{ zIndex: zIndex}}
        >
          <IoMdClose size={24} />
        </button>
        <div className="modal-body" style={{
          minHeight: minHeight
        }}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
