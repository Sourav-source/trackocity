import React, { useEffect, useState } from "react";
import {
  setGoogleAds,
  setLinkedIn,
  setMeta,
} from "../../services/api/integrationApis";
import { toastSetter } from "../../components/ToastContainer";
import { fetchGoogleAdAccounts } from "../../redux/reducers/googleAdAccountsSlice";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { normalizePath } from "../../utils";
import { fetchLinkedInAccounts } from "../../redux/reducers/linkedInAccountSlice";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";

const LinkedInAds = ({
  setIsPopupOpen,
  setPopupChildren,
  linkedInCustomers,
  linkedInAccessToken,
  setLadsaccnt,
  setInte,
  expire_in,
  refresh_token,
  refresh_token_expire_in,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // State to hold selected Google Ads accounts
  const [selectedOptions, setSelectedOptions] = useState([]);
  const { linkedInAccounts } = useSelector((state) => state.linkedIn);


  // Retrieve input type and system ID from local storage
  const inputType = localStorage.getItem("t_popupInputType");
  const systemid = localStorage.getItem("t_systemid");
  const { getFeatureLimit } = useFeatureAccess()
  const accountLimit = getFeatureLimit("ADS_CHANNEL")
  const previouslyAddedAccount = linkedInAccounts?.accounts?.length || 0


  useEffect(() => {
    if (linkedInCustomers && linkedInCustomers.length === 1) {
      setSelectedOptions([linkedInCustomers[0]]); // Automatically select the first (and only) option
    }
  }, [linkedInCustomers]);

  // Function to handle option selection
  const handleOptionChange = (item) => {
    if (inputType === "radio") {
      // For radio input, allow only one selection
      setSelectedOptions([item]);
    } else {
      // For checkbox input, allow up to 3 selections
      if (selectedOptions.includes(item)) {
        // If already selected, remove it
        setSelectedOptions(selectedOptions.filter((option) => option !== item));
      } else {
        // If not selected and less than 3 selected, add it
        if (selectedOptions.length + previouslyAddedAccount < accountLimit) {
          setSelectedOptions([...selectedOptions, item]);
        } else {
          // Alert if trying to select more than 3 accounts
          const infoMessage = `You can only select up to ${accountLimit} LinkedIn accounts.`;
          toastSetter("info", infoMessage);
        }
      }
    }
  };

  // Form submission handler
  // const formSubmitHandler = (e) => {
  //   e.preventDefault();
  //   console.log(selectedOptions);

  //   // Call the API to set Google Ads
  //   selectedOptions.forEach((account) => {
  //     setLinkedIn({
  //       accessToken: linkedInAccessToken,
  //       expire_in: expire_in,
  //       refresh_token: refresh_token,
  //       refresh_token_expire_in: refresh_token_expire_in,
  //       account: account,
  //       account_name: account,
  //     })
  //       .then((res) => {
  //         if (res.status && res.status === 200) {
  //           // Successful response handling
  //           console.log(res, "ycqutdvuwdvwpd");
  //           toastSetter("success", `LinkedIn Success`);
  //           dispatch(fetchLinkedInAccounts()).unwrap(); // Fetch updated accounts
  //           dispatch(setLadsaccnt(true)); // Set account status to true
  //         }
  //       })
  //       .catch((error) => {
  //         // Error handling
  //         console.log("Login Error:", error);
  //         toastSetter("error found");
  //         dispatch(setLadsaccnt(false)); // Set account status to false
  //       })
  //       .finally(() => {
  //         // Close the popup and reset children
  //         setIsPopupOpen(false);
  //         setPopupChildren("");
  //         normalizePath(location, navigate); // Normalize the path after submission
  //       });
  //   });
  // };

  const formSubmitHandler = async (e) => {
    e.preventDefault();
    console.log('clicked here ')
    // Create an array of promises for each LinkedIn account
    let data = {
      token: linkedInAccessToken,
      expire_in: expire_in,
      refresh_token: refresh_token,
      refresh_token_expire_in: refresh_token_expire_in,
    }
    let systemId = localStorage.t_systemid
    if (systemId) {
      data.systemId = systemId
    }
    const promises = selectedOptions.map((account) =>
      setLinkedIn({
        ...data, account: account,
        account_name: account,
      })
    );

    try {
      const results = await Promise.all(promises);
      console.log(results);

      // Handle the results after all promises are resolved
      results.forEach((res) => {
        if (res.status && res.status === 201) {
          toastSetter("success", "LinkedIn Ads Success");
          setIsPopupOpen(false);
          setPopupChildren("");
          normalizePath(location, navigate); // Normalize the path after submission
          window.location.reload();
        } else {
          toastSetter(
            "error",
            `LinkedIn Ads Error: ${res.message || "Unknown error"}`
          );
        }
      });

      // After successful API calls, update state and fetch accounts
      dispatch(fetchLinkedInAccounts()).unwrap(); // Fetch updated accounts
      dispatch(setLadsaccnt(true)); // Set account status to true
    } catch (error) {
      // Handle any errors during the API calls
      console.error("Error during LinkedIn Ads setup:", error);
      toastSetter("error", "LinkedIn Ads Error");
      dispatch(setLadsaccnt(false)); // Set account status to false on error
    } finally {
      // Close the popup and reset children
      setIsPopupOpen(false);
      setPopupChildren("");
      normalizePath(location, navigate); // Normalize the path after submission
    }
  };

  // Handle clicks on the disabled button
  const handleDisabledButtonClick = () => {
    if (selectedOptions.length < 1) {
      const alertMessage = "Please select at least one LinkedIn Ads account.";
      toastSetter("info", alertMessage); // Alert if no account is selected
    }
  };

  let findAccounts = linkedInCustomers && linkedInCustomers?.filter((item) => {
    let findAccount = linkedInAccounts?.accounts?.find(({ accountid, }) => accountid === item)
    if (!findAccount) return item
  })

  // console.log("linkedInAccounts ", linkedInAccounts)



  return (
    <div className="integration-popup-container">
      <h2 className="integration-popup-heading">LinkedInAds</h2>
      <label className="integration-popup-form-label">
        Select LinkedIn Ads Account (
        <span style={{ color: "#dbff00" }}>{inputType === "radio" ? "only 1" : `up to ${accountLimit}`})</span>
      </label>
      <form className="integration-popup-form">
        {findAccounts && // Render checkboxes for each Google customer
          findAccounts?.map((item, index) => {
            // let findAccount = linkedInAccounts?.accounts?.find(({ accountid, }) => accountid === item)
            // if (findAccount) return null
            return <span style={{ width: "100%" }} key={index}>
              <div className="integration-popup-input input-checkbox">
                <input
                  type={inputType} // Input type based on the selection mode (radio/checkbox)
                  value={item}
                  checked={selectedOptions.includes(item)} // Check if the option is selected
                  onChange={() => handleOptionChange(item)} // Handle option change
                  style={{ cursor: "pointer", marginRight: "10px" }}
                  disabled={linkedInCustomers.length === 1} // Disable input if only one item exists
                />
                <span>{item}</span> {/* Display account name */}
              </div>
            </span>
          })}
        {
          findAccounts && findAccounts?.length === 0 && <div style={{
            color: "#fff",
            marginTop: "1rem"

          }}>
            <h4>No Accounts Found</h4>
          </div>
        }
      </form>
      <button
        type="button"
        className={
          selectedOptions.length < 1
            ? "integration-popup-submit integration-popup-submit-disabled"
            : "integration-popup-submit"
        }
        onClick={
          selectedOptions.length < 1
            ? handleDisabledButtonClick // Show alert if button is disabled
            : formSubmitHandler // Submit the form if valid
        }
      >
        Submit
      </button>
    </div>
  );
};

export default LinkedInAds;
