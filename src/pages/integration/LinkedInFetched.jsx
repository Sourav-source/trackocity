import React, { useEffect, useRef } from "react";
import { FiCopy } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { IoIosArrowBack, IoMdVideocam } from "react-icons/io";
import { googleAdsLogo } from "../../assets";
import { useDispatch } from "react-redux";
import { toastSetter } from "../../components/ToastContainer";
import { deleteLinkedInAccount } from "../../services/api/integrationApis";
import { fetchLinkedInAccounts } from "../../redux/reducers/linkedInAccountSlice";
import { linkedinlogo } from "../../assets";
// import { deleteGoogleAccount } from "../../services/api/integrationApis";

const LinkedInFetched = (props) => {
  const {
    setLadsaccnt,
    linkedInAccounts,
    listAccessibleCustomers,
    popupHandler,
    accountLimit
  } = props;

  const dispatch = useDispatch();
  const scriptRef = useRef(null); // Ref for the code block

  // Function to copy UTM parameters to clipboard
  const copyLinkedInUtm = () => {
    const utmText = `ad_source='linkedin'&ad_id={{CREATIVE_ID}}&campaign_id={{CAMPAIGN_GROUP_ID}}`; // UTM parameters

    // Create a temporary textarea to copy the text
    const tempTextarea = document.createElement("textarea");
    tempTextarea.value = utmText; // Set the value to UTM text
    document.body.appendChild(tempTextarea);
    tempTextarea.select(); // Select the text
    document.execCommand("copy"); // Execute copy command
    document.body.removeChild(tempTextarea); // Remove the textarea
    const infoMessage = "Utm copied to clipboard!"; // Success message
    toastSetter("info", infoMessage); // Display toast notification
  };

  //https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=86ldwctf7zb6a0&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fintegration&scope=r_ads,r_ads_reporting/46
  //https://accounts.google.com/o/oauth2/auth/oauthchooseaccount?response_type=code&client_id=137526578448-2057b6id3ogcousvr39ov9ghguin940t.apps.googleusercontent.com&redirect_uri=http%3A%2F%2Flocalhost%3A5000%2Fgoogle%2Foauth2callback&scope=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fadwords&state=cddf40d92567f874eb8df403d015094d21182131909bf169ec95227ed56732a4&access_type=offline&prompt=consent&include_granted_scopes=true&service=lso&o2v=1&ddm=1&flowName=GeneralOAuthFlow
  useEffect(() => {
    if (linkedInAccounts === undefined) dispatch(setLadsaccnt(false));
  }, [linkedInAccounts]);

  // Function to handle LinkedIn account deletion
  const handleDeleteLinkedInAccount = async (id) => {
    console.log(id);
    try {
      const res = await deleteLinkedInAccount({ id: id });
      console.log(res);
      console.log(linkedInAccounts);
      // Check if the delete operation was successful
      if (res.data.message === "Account successfully deleted") {
        // Fetch the updated meta accounts
        dispatch(fetchLinkedInAccounts());

        // Dispatch based on the metaAccounts length

        if (linkedInAccounts && linkedInAccounts.accounts.length > 0) {
          dispatch(setLadsaccnt(true));
        } else {
          dispatch(setLadsaccnt(false));
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Back button to navigate to the previous screen */}
        <button
          onClick={() => dispatch(setLadsaccnt(false))}
          className="back-button"
        >
          <IoIosArrowBack /> Back
        </button>{" "}
        {/* Video icon to open a popup for Google UTM */}
        {/* <IoMdVideocam
          className="onboard-video-icon onboard-video-icon-google-utm"
          style={{ position: "unset", float: "none" }}
          onClick={() => popupHandler("google-utm")}
        /> */}
      </div>
      <h2 className="integration-app-heading">LinkedIn Ads Accounts</h2>

      <div
        className="integration-app-container-gads"
        style={{ marginBottom: "80px" }}
      >
        {linkedInAccounts &&
          linkedInAccounts?.accounts?.length > 0 &&
          linkedInAccounts?.accounts?.map((ladsaccnt, i) => (
            <div className="integration-app-cards-gads" key={i}>
              {/* Display account name */}
              <button
                className="button-delete-google"
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
                onClick={() => handleDeleteLinkedInAccount(ladsaccnt.id)} // Call delete on button click
              >
                <MdDelete size={24} color="white" />
              </button>
              <h2 style={{ color: "#fff" }}>{ladsaccnt?.accountname}</h2>
              <p
                style={{
                  color: "#fff",
                  fontSize: "30px",
                  fontWeight: "600",
                }}
              >
                {/* Display account ID */}
                {ladsaccnt?.accountid}
              </p>
              {/* Button to reconnect to the Google Ads account */}
              <button
                className="app-button-reconnect"
                onClick={() =>
                  listAccessibleCustomers("radio", ladsaccnt?.id, "linkedIn")
                }
              >
                Reconnect
              </button>
            </div>
          ))}

        {/* Show a card to connect with Linkedin if less than 3 accounts are present */}
        {
          linkedInAccounts && linkedInAccounts?.accounts?.length < accountLimit && (
            // [...Array(3 - linkedInAccounts.accounts.length)].map((_, i) => (
            <div
              className="integration-app-cards-gads"
              style={{ cursor: "pointer" }}
              onClick={() => listAccessibleCustomers("radio", null, "linkedIn")}
            // key={i}
            >
              <img
                src={linkedinlogo}
                alt="linkedIn-ads"
                style={{ width: "45px" }} // Logo size
              />

              <p
                style={{
                  textAlign: "center",
                  fontFamily: "Inter",
                  fontSize: "18.603px",
                  fontStyle: "normal",
                  fontWeight: "500",
                  lineHeight: "normal",
                  color: "white",
                }}
              >
                Connect with
                <br /> LinkedIn
              </p>
              <h2 style={{ color: "#fff", fontSize: "16px" }}>
                Add an Account
              </h2>
              <div className="plus">
                <img className="plus-icon" src="/Group 2910.svg" />{" "}
                {/* Plus icon for adding an account */}
              </div>
            </div>
          )
          // ))
        }
      </div>
      <h4
        style={{
          fontSize: "18px",
          color: "#fff",
        }}
      >
        URL Parameter LinkedIn :
      </h4>
      <div
        className="code-container"
        style={{
          width: "40vw",
          justifyContent: "space-between",
          minWidth: "max-content",
        }}
      >
        <pre ref={scriptRef} className="code">
          <code>
            {"\n"}
            {
              "ad_source=linkedin&ad_id={{CREATIVE_ID}}&campaign_id={{CAMPAIGN_GROUP_ID}\n"
            }
            {"\n"}
          </code>
        </pre>

        {/* Button to copy UTM parameters */}
        <button onClick={copyLinkedInUtm} className="copy-button">
          <FiCopy scale={0.8} size={22} /> {/* Copy icon */}
        </button>
      </div>
    </>
  );
};

export default LinkedInFetched;
