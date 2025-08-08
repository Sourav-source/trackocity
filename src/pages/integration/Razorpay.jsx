import React, { useRef } from "react";
import { FiCopy } from "react-icons/fi"; // Importing copy icon
import { useDispatch, useSelector } from "react-redux"; // Redux selector for state management
import { toastSetter } from "../../components/ToastContainer"; // Function to show toast notifications
import { shortenURL } from "../../utils/shortenUrl"; // Utility to shorten URLs
import {
  setRazorpay,
  shoIntegration,
} from "../../services/api/integrationApis"; // API calls
import { useFormik } from "formik"; // Formik for form management
import * as Yup from "yup"; // Yup for form validation
import { setAccountConnect } from "../../redux/reducers/IntegrationSlice";
// import { setAccountConnect } from "../../redux/reducers/IntegrationSlice";

const Razorpay = ({
  signatureKey,
  setIsPopupOpen,
  setPopupChildren,
  setInte,
}) => {
  // Retrieve workspace ID and access token from local storage
  const workSpaceId = localStorage.getItem("t_workSpaceId");
  const accessToken = localStorage.getItem("t_accessToken");
  const textRef = useRef(null); // Reference for the URL text
  const fullURL = `https://backend.trackocity.io/clientpayment/${workSpaceId}/razorpaywebhook`; // Full URL for webhook
  const dispatch = useDispatch();

  // Function to copy the webhook URL to clipboard
  const copyText = () => {
    const tempTextArea = document.createElement("textarea");
    tempTextArea.value = fullURL;
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    document.execCommand("copy");
    document.body.removeChild(tempTextArea);
    toastSetter("success", "Copied to clipboard");
  };

  // Validation schema for the form fields
  const validationSchema = Yup.object().shape({
    razorpaySignature: Yup.string().required("Field is required"),
  });

  // Formik setup for form management
  const formik = useFormik({
    initialValues: {
      razorpaySignature: signatureKey,
    },
    validationSchema,
    onSubmit: (values, { setSubmitting }) => {
      setSubmitting(true);

      // Call the API to submit Razorpay details
      setRazorpay({
        razorpay_signature: values.razorpaySignature,
      })
        .then((res) => {
          shoIntegration()
            .then((integrationStatus) => {
              dispatch(setAccountConnect(integrationStatus));
              toastSetter(
                "success",
                "Razorpay setup and integration status updated!"
              );
            })
            .catch((error) => {
              console.error("Error fetching integration status:", error);
              toastSetter("error", "Error updating integration status");
            });
        })
        .catch((error) => {
          console.error("Error setting Razorpay configuration:", error);
          toastSetter("error", "Error submitting Razorpay configuration");
        })
        .finally(() => {
          setSubmitting(false); // Reset submitting state
          setIsPopupOpen(false); // Close the popup
          setPopupChildren("");
        });
    },
  });

  return (
    <div className="integration-popup-container">
      <h2 className="integration-popup-heading">Razorpay</h2>
      <form className="integration-popup-form" onSubmit={formik.handleSubmit}>

        {/* Webhook URL Display with Copy Button */}
        <span style={{ width: "100%" }}>
          <label className="integration-popup-form-label">Webhook URL</label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
            }}
            className="integration-popup-input"
          >
            <p ref={textRef} className="text-dec-none webhook-link">
              {shortenURL(fullURL, 50)} {/* Shortened URL for display */}
            </p>
            <button
              type="button"
              className="copy-button"
              style={{ top: "0", left: "0" }}
              onClick={copyText} // Trigger copy function on click
              onMouseEnter={() => {
                textRef.current.style.textDecoration = "underline"; // Underline on hover
                textRef.current.setAttribute("data-tooltip", "Click to copy"); // Show tooltip
              }}
              onMouseLeave={() => {
                textRef.current.style.textDecoration = "none"; // Remove underline
                textRef.current.removeAttribute("data-tooltip"); // Hide tooltip
              }}
            >
              <span className="tooltip-text">Click to copy</span>
              <FiCopy scale={0.8} size={22} /> {/* Copy icon */}
            </button>
          </div>
        </span>

        {/* Signature Key Input */}
        <span style={{ width: "100%" }}>
          <label className="integration-popup-form-label">Signature Key</label>
          <input
            id="razorpaySignature"
            name="razorpaySignature"
            type="text"
            className="integration-popup-input"
            value={formik.values.razorpaySignature} // Controlled input
            readOnly // Make this input read-only
          />
        </span>
      </form>

      {/* Submit Button */}
      <button
        type="button"
        className="integration-popup-submit"
        disabled={formik.isSubmitting} // Disable button if form is submitting
        onClick={formik.handleSubmit} // Trigger Formik's submit handler
      >
        Submit
      </button>
    </div>
  );
};

export default Razorpay;
