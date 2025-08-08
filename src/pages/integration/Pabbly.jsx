import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  getPabblyAuthorization,
  setPabbly,
} from "../../services/api/integrationApis";
import { shoIntegration } from "../../services/api/integrationApis";
import { toastSetter } from "../../components/ToastContainer";
import { setAccountConnect } from "../../redux/reducers/IntegrationSlice";
import { useDispatch } from "react-redux";
import { shortenURL } from "../../utils/shortenUrl";
import { FiCopy } from "react-icons/fi";

const Pabbly = ({ setIsPopupOpen, setPopupChildren }) => {
  // Retrieve workspace ID from local storage
  const workSpaceId = localStorage.getItem("t_workSpaceId");

  // Define validation schema (currently empty)
  const validationSchema = Yup.object().shape({});

  // State to hold the authorization key
  const [authorization, setAuthorization] = useState("");

  const dispatch = useDispatch();

  // Formik setup for form management
  const formik = useFormik({
    initialValues: {
      endpoint: `https://backend.trackocity.io/clientchannel/${workSpaceId}/pabblyorderendpoint`, // Set the endpoint URL
      authorization: authorization, // Set the authorization key
    },
    validationSchema,
    onSubmit: (values, { setSubmitting }) => {
      setSubmitting(true); // Set submitting state to true

      setPabbly({})
        .then((res) => {
          shoIntegration()
            .then((integrationStatus) => {
              dispatch(setAccountConnect(integrationStatus));
              toastSetter(
                "success",
                "Pabbly setup and integration status updated!"
              );
            })
            .catch((error) => {
              console.error("Error fetching integration status:", error);
              toastSetter("error", "Error updating integration status");
            });
        })
        .catch((error) => {
          console.error("Error setting Razorpay configuration:", error);
          toastSetter("error", "Error submitting Pabbly configuration");
        })
        .finally(() => {
          setSubmitting(false); // Reset submitting state
          setIsPopupOpen(false); // Close the popup
          setPopupChildren("");
        });
    },
  });

  // Fetch the Pabbly authorization key when the component mounts
  useEffect(() => {
    getPabblyAuthorization()
      .then((res) => {
        setAuthorization(res.key); // Set the authorization key from response
        formik.setValues({
          ...formik.values,
          authorization: res.key, // Update Formik values with the new key
        });
      })
      .catch((error) => {
        console.log("Authorization Error:", error); // Log error if any
      });
  }, [setAuthorization]); // Dependency array includes formik and setAuthorization


  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        toastSetter("success", "Copied to clipboard");
      })
      .catch((err) => {
        console.error('Failed to copy text: ', err);
      });
  }


  return (
    <div className="integration-popup-container">
      <h2 className="integration-popup-heading">Pabbly</h2>
      <form className="integration-popup-form">
        <span style={{ width: "100%" }}>
          <label className="integration-popup-form-label">Endpoint</label>
          <span style={{ position: 'relative' }}>
            <input
              id="endpoint"
              name="endpoint"
              type="text"
              className="integration-popup-input"
              value={shortenURL(formik.values.endpoint, 50)} // Set the endpoint input value
              readOnly // Make the endpoint input read-only
            />
            <button
              type="button"
              className="copy-button"
              style={{ top: "0", right: "10px", left: "auto", position: "absolute" }}
              onClick={() => handleCopy(formik.values.endpoint)} // Trigger copy function
            >
              <span className="tooltip-text">Click to copy</span>
              <FiCopy scale={0.8} size={22} />
            </button>
          </span>
        </span>
        <span style={{ width: "100%" }}>
          <label className="integration-popup-form-label">Authorization</label>
          <span style={{ position: 'relative' }}>
            <input
              id="authorization"
              name="authorization"
              type="text"
              className="integration-popup-input"
              value={shortenURL(formik.values.authorization, 50)} // Set the authorization input value
              readOnly // Make the authorization input read-only
            />
            <button
              type="button"
              className="copy-button"
              style={{ top: "0", right: "10px", left: "auto", position: "absolute" }}
              onClick={() => handleCopy(formik.values.authorization)} // Trigger copy function
            >
              <span className="tooltip-text">Click to copy</span>
              <FiCopy scale={0.8} size={22} />
            </button>
          </span>
        </span>
      </form>
      <button
        type="button"
        className="integration-popup-submit"
        disabled={formik.isSubmitting} // Disable the button if submitting
        onClick={formik.handleSubmit} // Trigger Formik's submit handler
      >
        Submit
      </button>
    </div>
  );
};

export default Pabbly;
