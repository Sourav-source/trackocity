import React, { useEffect, useState } from "react";
import { IoMdVideocam } from "react-icons/io"; // Import video camera icon
import { FaArrowRightLong } from "react-icons/fa6"; // Import arrow icon for button
import { shoIntegration } from "../../services/api/integrationApis";
import { useSelector } from "react-redux";

const AppCard = (props) => {
  const {
    app,
    popupHandler,
    connectGoogleAdAccounts,
    connectMetaAdAccounts,
    connectLinkedInAdAccounts,
    inte,
    accountsConnected,
  } = props;
  // console.log(integrationStatus);
  const [change, setChange] = useState(false);
  const { currentClient } = useSelector((state) => state.agency);

  // State to track the connection status of the app
  // const [isConnected, setIsConnected] = useState(false);
  // const { accountsConnected } = useSelector((state) => state.integration)

  // console.log('accountsConnected ', app.name, " : ", accountsConnected)
  // useEffect to check localStorage for the integration status when the component mounts
  // useEffect(() => {
  //   const appStatusFromLocalStorage = localStorage.getItem(
  //     `${app.name}_connected`
  //   );

  //   if (appStatusFromLocalStorage) {
  //     setIsConnected(appStatusFromLocalStorage === "true");
  //   }
  // }, [app.name, accountsConnected]);

  // Function to fetch integration status and update localStorage
  // useEffect(() => {
  //   console.log("name :: ", app.name, integrationStatus?.woocommerce)
  //   if (integrationStatus) {
  //     let appConnected = false;
  //     // Check integration status based on app name

  //     if (app.name === "Shopify" && integrationStatus?.shopify) {
  //       appConnected = true;
  //     } else if (
  //       app.name === "Woo Commerce" &&
  //       integrationStatus.woocommerce
  //     ) {
  //       appConnected = true;
  //     } else if (app.name === "Razorpay" && integrationStatus?.razorpay) {
  //       appConnected = true;
  //     } else if (app.name === "Cashfree" && integrationStatus?.cashfree) {
  //       appConnected = true;
  //     }
  //     // Save the connection status to localStorage and update state

  //     localStorage.setItem(
  //       `${app.name}_connected`,
  //       appConnected ? "true" : "false"
  //     );
  //     setIsConnected(appConnected);
  //   }

  // }, [app.name, currentClient, inte, integrationStatus]);

  // Function to handle video popup when the video icon is clicked
  const handleVideoPopup = (app) => {
    const { videoTutorial } = app;
    if (!videoTutorial) return;
    popupHandler(videoTutorial);
  };

  // Function to handle connection based on app integration type
  const handleConnect = (app) => {
    const { integrationPopup } = app;
    if (!integrationPopup) return;

    // Handle the connection logic for Google Ads, Meta Ads, or any other integrations
    if (integrationPopup === "Google Ads") {
      connectGoogleAdAccounts(); // Connect to Google Ads
    } else if (integrationPopup === "Linkedin") {
      connectLinkedInAdAccounts();
    } else if (integrationPopup === "Meta Ads") {
      connectMetaAdAccounts(); // Connect to Meta Ads
    } else {
      popupHandler(integrationPopup); // Call popupHandler for other integrations
    }

    // Update the connection status in localStorage after connecting
    // localStorage.setItem(`${app.name}_connected`, "true");
    // setIsConnected(true);
  };

  // console.log(accountsConnected, app.name);

  return (
    <div className="integration-app-cards" style={{ position: "relative" }}>
      {/* Display video icon if the app has a video tutorial */}
      {app.videoTutorial && (
        <IoMdVideocam
          className="onboard-video-icon"
          onClick={() => handleVideoPopup(app)} // Call handleVideoPopup when icon is clicked
        />
      )}
      {/* Display the app logo */}
      <img
        src={app.logo}
        alt={app.name.toLowerCase()}
        style={{
          backgroundColor: `${(app.name.toLowerCase() === "stripe" || app.name.toLowerCase() === "paypal") ? "#fff" : ""
            }`,
          borderRadius: `${(app.name.toLowerCase() === "stripe" || app.name.toLowerCase() === "paypal") ? "50%" : ""}`,
          padding: `${(app.name.toLowerCase() === "stripe" || app.name.toLowerCase() === "paypal") ? "8px" : ""}`,
          width: `${(app.name.toLowerCase() === "stripe" || app.name.toLowerCase() === "paypal") ? "76px" : ""}`,
          height: `${(app.name.toLowerCase() === "stripe" || app.name.toLowerCase() === "paypal") ? "auto" : ""}`,
        }}
      />
      {/* Display the app title */}
      <div className="app-title">{app.name}</div>
      {/* Display the app description */}
      <div className="app-description">{app.description}</div>
      {/* Button to connect the app */}
      <button
        className={
          app.name == "Razorpay" && accountsConnected?.razorpay == true
            ? "app-button connected-btn"
            : app.name == "Cashfree" && accountsConnected?.cashfree == true
              ? "app-button connected-btn"
              : app.name == "Stripe" && accountsConnected?.stripe == true
                ? "app-button connected-btn"
                : app.name == "Paypal" && accountsConnected?.paypal == true
                  ? "app-button connected-btn"
                  : app.name == "Shopify" && accountsConnected?.shopify == true
                    ? "app-button connected-btn"
                    : app.name == "Woo Commerce" &&
                      accountsConnected?.woocommerce == true
                      ? "app-button connected-btn"
                      : "app-button"
        }
        onClick={() => handleConnect(app)}
        disabled={
          app.name == "Razorpay" && accountsConnected?.razorpay == true
            ? true
            : app.name == "Cashfree" && accountsConnected?.cashfree == true
              ? true
              : app.name == "Stripe" && accountsConnected?.stripe == true
                ? true
                : app.name == "Paypal" && accountsConnected?.paypal == true
                  ? true
                  : app.name == "Shopify" && accountsConnected?.shopify == true
                    ? true
                    : app.name == "Woo Commerce" &&
                      accountsConnected?.woocommerce == true
                      ? true
                      : false
        }
      >
        {/* <span className="span">{isConnected ? "Connected" : "Connect"}</span> */}
        <span className="span">
          {app.name == "Razorpay" && accountsConnected?.razorpay == true
            ? "Connected"
            : app.name == "Cashfree" && accountsConnected?.cashfree == true
              ? "Connected"
              : app.name == "Stripe" && accountsConnected?.stripe == true
                ? "Connected"
                : app.name == "Paypal" && accountsConnected?.paypal == true
                  ? "Connected"
                  : app.name == "Shopify" && accountsConnected?.shopify == true
                    ? "Connected"
                    : app.name == "Woo Commerce" &&
                      accountsConnected?.woocommerce == true
                      ? "Connected"
                      : "Connect"}
        </span>

        {(app.name === "Google Ads" ||
          app.name === "Meta" ||
          app.name === "LinkedIn") && <FaArrowRightLong />}
      </button>
    </div>
  );
};

export default AppCard;
