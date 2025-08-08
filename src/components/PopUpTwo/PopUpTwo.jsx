import React, { useState } from "react";
import { MdClear } from "react-icons/md";
import "./styles.css";
import { useDispatch, useSelector } from "react-redux";
import { setUserdata } from "../../redux/reducers/userJourneySlice";

const PopUpTwo = ({ isOpen, onClose, children }) => {
  // const [display, setDisplay] = useState(null);
  const data = useSelector((state) => state.userJourney);
  console.log("userjourney", data);
  console.log(isOpen);
  const dispatch = useDispatch();
  const handleClose = () => {
    dispatch(setUserdata(""));
    // setDisplay("none");
    onClose();
  };
  // const handleTwoPopUp = () => {
  //   // dispatch(setUserdata(""));
  //   // onClose();
  // };
  return (
    <>
      {isOpen && ( // Use && for conditional rendering
        <div
          className="popup-overlaytwo"
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: "999",
          }}
        >
          <div
            className="popup-contenttwo"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "transparent",
              position: "relative",
              margin: "2px",
              borderRadius: "8px",
              boxShadow: "0 0 10px rgba(0, 0, 0, 0.3)",
            }}
          >
            <button
              className="close-buttontwo"
              onClick={handleClose}
              style={{
                position: "absolute",
                top: "2.1875rem",
                right: "1.875rem",
                cursor: "pointer",
                backgroundColor: "#fff",
                border: "none",
                outline: "none",
                color: "#252629",
                zIndex: "999",
                height: "1.125rem",
                width: "1.125rem",
                borderRadius: "50%",
              }}
            >
              <MdClear size={18} />
            </button>
            {/* Render children or other content here */}
            {children}
          </div>
        </div>
      )}
    </>
  );
};

export default PopUpTwo;
