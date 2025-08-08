import React, { useState, useEffect, useRef } from "react";
import "./styles.css";
import {
  googleAdsLogo,
  metaLogo,
  pabblyLogo,
  razorpayLogo,
  shopifyLogo,
  woocommerceLogo,
} from "../../assets";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaArrowRightLong } from "react-icons/fa6";
import { FiCopy } from "react-icons/fi";
import { LoginSocialFacebook } from "reactjs-social-login";
import { Popup } from "../../components";
import Razorpay from "./Razorpay";
import Shopify from "./Shopify";
import WooCommerce from "./WooCommerce";
import { extractCustomerIDsAndRefreshToken } from ".";
import GoogleAds from "./GoogleAds";
import { useDispatch, useSelector } from "react-redux";
import MetaAds from "./MetaAds";
import { getIntegration, setMeta } from "../../services/api/integrationApis";
import { refreshLoggedInUser } from "../../services/api/authApis";
import catchAsync from "../../utils/catchAsync";
import http from "../../services/api/http";
import Pabbly from "./Pabbly";
import { fetchMetaAccounts } from "../../redux/reducers/IntegrationSlice";
import { fetchGoogleAdAccounts } from "../../redux/reducers/googleAdAccountsSlice";
import { IoIosArrowBack } from "react-icons/io";
import { normalizePath } from "../../utils";
import { startTour, stopTour } from "../../redux/reducers/joyrideSlice";
import { setMadsaccnt } from "../../redux/reducers/madsaccntSlice";
import { setMetautm } from "../../redux/reducers/metautmSlice";
import { IoMdVideocam } from "react-icons/io";



// Function to get data from local storage
const getLocalStorageItem = (key, defaultValue) => {
  const storedValue = localStorage.getItem(key);
  return storedValue ? JSON.parse(storedValue) : defaultValue;
};

// Function to set data in local storage
const setLocalStorageItem = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const Integration = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const madsaccnt = useSelector((state) => state.madsaccnt);
  const metautm = useSelector((state) => state.metautm);

  const workSpaceId = localStorage.getItem("t_workSpaceId");
  const accessToken = localStorage.getItem("t_accessToken");
  // New Commit
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupChildren, setPopupChildren] = useState("");
  const [signatureKey, setSignatureKey] = useState("");
  const [googleCustomers, setGoogleCustomers] = useState([]);
  const [googleRefreshToken, setGoogleRefreshToken] = useState(null);
  const [metaAccessToken, setMetaAccessToken] = useState(
    () => getLocalStorageItem("metaAccessToken", "") || ""
  );
  const [metaCustomers, setMetaCustomers] = useState(() =>
    getLocalStorageItem("metaCustomers", [] || [])
  );
  const [paging, setPaging] = useState(null);
  const [gadsaccnt, setGadsaccnt] = useState(() =>
    getLocalStorageItem("gadsaccnt", false)
  );

  useEffect(() => {
    if (metaAccessToken && metaAccessToken !== "") {
      setLocalStorageItem("metaAccessToken", metaAccessToken);
    }
  }, [metaAccessToken]);

  useEffect(() => {
    if (metaCustomers && metaCustomers.length > 0) {
      setLocalStorageItem("metaCustomers", metaCustomers);
    }
  }, [metaCustomers]);

  useEffect(() => {
    setLocalStorageItem("gadsaccnt", gadsaccnt);
  }, [gadsaccnt]);

  const { googleAdAccounts, isFetching, isError } = useSelector(
    (state) => state.googleAdAccounts
  );

  const integration = useSelector((state) => state.integration);

  useEffect(() => {
    const generateRandomString = () => {
      const characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
      let result = "";
      const charactersLength = characters.length;
      for (let i = 0; i < 20; i++) {
        result += characters.charAt(
          Math.floor(Math.random() * charactersLength)
        );
      }
      return result;
    };

    setSignatureKey(generateRandomString());
  }, [popupChildren, isPopupOpen]);

  useEffect(() => {
    console.log("extract customer ids", window.location.href);
    const { customerIDs, refreshToken } = extractCustomerIDsAndRefreshToken(
      window.location.href
    );

    if (
      Array.isArray(customerIDs) &&
      customerIDs.length > 0 &&
      refreshToken !== null
    ) {
      setGoogleCustomers(customerIDs);
      setGoogleRefreshToken(refreshToken);
      popupHandler("Google Ads");
    } else {
      console.log("No accessible customers found");
    }
  }, [googleCustomers.length > 0 && googleRefreshToken !== null]);

  const openPopup = () => {
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    popupChildren === "meta-utm" && handleCopyScriptTour();
    setIsPopupOpen(false);
    // localStorage.removeItem("gadsaccnt");
    // localStorage.removeItem("madsaccnt");
    localStorage.removeItem("metaAccessToken");
    localStorage.removeItem("metaCustomers");
    normalizePath(location, navigate);
  };

  function popupHandler(params) {
    console.log(params);
    openPopup();
    setPopupChildren(params);
  }

  function onLinkAdsAccount(g_id) {
    let id = g_id ? g_id : null;
    window.location.href = `${import.meta.env.VITE_REACT_APP_BASE_URL}/google/authorize/${id}`;
  }

  const listAccessibleCustomers = catchAsync(async (type, id) => {
    localStorage.setItem("t_systemid", id);
    if (!type) return;
    if (type) {
      localStorage.setItem("t_popupInputType", type);
    }
    try {
      onLinkAdsAccount(id);
      return;
    } catch (error) {
      console.log("Error fetching accessible customers:", error);
    }
  });

  useEffect(() => {
    dispatch(fetchGoogleAdAccounts()).unwrap();
  }, [gadsaccnt]);

  useEffect(() => {
    dispatch(fetchMetaAccounts()).unwrap();
  }, [madsaccnt]);

  const connectGoogleAdAccounts = async () => {
    try {
      if (!googleAdAccounts || googleAdAccounts.accounts.length <= 0) {
        await listAccessibleCustomers("checkbox");
      } else if (googleAdAccounts && googleAdAccounts.accounts.length > 0) {
        setGadsaccnt(true);
      }
    } catch (error) {
      console.log("Error in checkGoogleAdAccounts:", error);
    }
  };

  const connectMetaAdAccounts = () => {
    try {
      if (
        !integration.metaAccounts ||
        integration.metaAccounts.accounts.length <= 0
      ) {
        dispatch(setMetautm(true));
        window.location.href = `https://www.facebook.com/v19.0/dialog/oauth?app_id=${import.meta.env.VITE_REACT_APP_APP_ID}&redirect_uri=${import.meta.env.VITE_REACT_APP_FRONT_END_BASE_URL}/integration&config_id=${import.meta.env.VITE_REACT_APP_CONFIG_ID}&response_type=code&override_default_response_type=True`;
      } else if (
        integration.metaAccounts &&
        integration.metaAccounts.accounts.length > 0
      ) {
        dispatch(setMadsaccnt(true));
      }
    } catch (error) {
      console.log("Error in connectMetaAdAccounts:", error);
    }
  };

  const handleFacebookCallback = async () => {
    const params = new URLSearchParams(window.location.search);
    const shortLivedToken = params.get("code");

    if (shortLivedToken) {
      try {
        const response = await fetch(
          `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${import.meta.env.VITE_REACT_APP_APP_ID}&redirect_uri=${import.meta.env.VITE_REACT_APP_FRONT_END_BASE_URL}/integration&client_secret=${import.meta.env.VITE_REACT_APP_CLIENT_SECRET}&code=${shortLivedToken}`
        );
        const data = await response.json();
        const longLivedToken = data.access_token;

        const adAccountsUrl = `https://graph.facebook.com/v19.0/me/adaccounts?access_token=${longLivedToken}&fields=id,name`;
        const res = await fetch(adAccountsUrl);
        const metadata = await res.json();

        console.log("Long-lived token:", longLivedToken);
        console.log("Ad accounts metadata:", metadata);

        setMetaAccessToken(longLivedToken);
        setMetaCustomers(metadata.data);

        if (metadata.data.length > 3) {
          popupHandler("Meta Ads");
        } else {
          autoFormSubmitHandler(longLivedToken, metadata.data);
        }
      } catch (error) {
        console.log("Error fetching ad accounts:", error.message);
      }
    }
  };

  const autoFormSubmitHandler = (metaAccessToken, metaCustomers) => {
    console.log("autoFormSubmitHandler", metaAccessToken, metaCustomers);
    setMeta({
      accessToken: metaAccessToken,
      expireon: null,
      accountinfo: metaCustomers,
    })
      .then((res) => {
        console.log(res);
      })
      .catch((error) => {
        console.log("Login Error:", error);
      })
      .finally(() => {
        setIsPopupOpen(false);
        setPopupChildren("");
        normalizePath(location, navigate);
      });
  };

  useEffect(() => {
    handleFacebookCallback();
  }, []);

  const [selectedTab, setSelectedTab] = useState(
    localStorage.getItem("selectedTab") || "Apps"
  );

  const [productId, setProductId] = useState(null);
  const [subDomain, setSubDomain] = useState(null);

  useEffect(() => {
    if (selectedTab === "Code") {
      handleCopyScript();
      getIntegration().then((res) => {
        console.log(res);
        console.log(subDomain);
        if (res && res.productid !== null) {
          setProductId(res.productid);
        }
        if (res && res.subdomain !== null) {
          setSubDomain(res.subdomain);
        }
      });
    }
  }, [selectedTab]);

  useEffect(() => {
    localStorage.setItem("selectedTab", selectedTab);
  }, [selectedTab]);

  const handleTabClick = (tabName) => {
    setSelectedTab(tabName);
  };
  const scriptRef = useRef(null);

  const copyScript = () => {
    const scriptText = `
      <script>
        var head = document.head;
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = "https://${subDomain}.trackocity.io/${productId}";
        head.appendChild(script);
      </script>
    `;

    const tempTextarea = document.createElement("textarea");
    tempTextarea.value = scriptText;
    document.body.appendChild(tempTextarea);
    tempTextarea.select();
    document.execCommand("copy");
    document.body.removeChild(tempTextarea);
    alert("Script copied to clipboard!");
  };
  const copyMetaUtm = () => {
    const utmText = `ad_source=facebook&ad_id={{ad.id}}}`;

    const tempTextarea = document.createElement("textarea");
    tempTextarea.value = utmText;
    document.body.appendChild(tempTextarea);
    tempTextarea.select();
    document.execCommand("copy");
    document.body.removeChild(tempTextarea);
    alert("Utm copied to clipboard!");
  };

  const copyGoogleUtm = () => {
    const utmText = `ad_source=google&ad_id={creative}&campaign_id={campaignid}`;

    const tempTextarea = document.createElement("textarea");
    tempTextarea.value = utmText;
    document.body.appendChild(tempTextarea);
    tempTextarea.select();
    document.execCommand("copy");
    document.body.removeChild(tempTextarea);
    alert("Utm copied to clipboard!");
  };

  const handleStartTour = () => {
    const steps = [
      {
        target: ".connect-meta-button-jride",
        content: "Click here to connect your Meta Ads.",
        placement: "bottom",
        disableBeacon: true,
      },
      {
        target: ".onboard-video-icon-meta",
        content:
          "Click on this Video icon to watch the video tutorial on connecting Meta Ads.",
        placement: "bottom",
        disableBeacon: true,
      },
    ];

    dispatch(startTour(steps));
  };

  const handleStartTourMetaUtm = () => {
    const steps = [
      {
        target: ".onboard-video-icon-meta-utm",
        content:
          "Click on this Video icon to watch the video tutorial on adding facebook utm.",
        placement: "bottom",
        disableBeacon: true,
      },
    ];

    dispatch(startTour(steps));
  };

  // const handleStartTourGoogleUtm = () => {
  //   const steps = [
  //     {
  //       target: ".onboard-video-icon-google-utm",
  //       content:
  //         "Click on this Video icon to watch the video tutorial on adding google utm.",
  //       placement: "bottom",
  //       disableBeacon: true,
  //     },
  //   ];

  //   dispatch(startTour(steps));
  // };

  const handleCopyScriptTour = () => {
    const steps = [
      {
        target: ".integration-header-nav-button-utm",
        content: "Click to navigate to Code Section",
        placement: "bottom",
        disableBeacon: true,
      },
    ];

    dispatch(startTour(steps));
  };

  const handleCopyScript = () => {
    const steps = [
      {
        target: ".onboard-video-icon-copy-section-video",
        content: "Click to see tutorial video",
        placement: "bottom",
        disableBeacon: true,
      },
    ];

    dispatch(startTour(steps));
  };

  useEffect(() => {
    if (
      (integration.metaAccounts !== undefined ||
        integration.metaAccounts !== null) &&
      integration.metaAccounts?.accounts.length > 0 &&
      madsaccnt === true &&
      metautm === true
    ) {
      handleStartTourMetaUtm();
    }

    // Clean up function to stop the tour
    return () => {
      dispatch(stopTour());
    };
  }, [integration.metaAccounts, madsaccnt, metautm, dispatch]);

  useEffect(() => {
    if (
      integration.isFetching === false &&
      (integration.metaAccounts === null ||
        integration.metaAccounts === undefined)
    ) {
      handleStartTour();
    }

    return () => {
      dispatch(stopTour());
    };
  }, [integration.metaAccounts, integration.isFetching, dispatch]);

  // handleStartTourGoogleUtm

  // const handleStartTourGoogleUtm = () => {
  //   const steps = [
  //     {
  //       target: ".onboard-video-icon-google-utm",
  //       content:
  //         "Click on this Video icon to watch the video tutorial on adding google utm.",
  //       placement: "bottom",
  //       disableBeacon: true,
  //     },
  //   ];

  //   dispatch(startTour(steps));
  // };

  // useEffect(() => {
  //   googleAdAccounts &&
  //     googleAdAccounts.accounts.length > 0 &&
  //     handleStartTourGoogleUtm();
  // }, [gadsaccnt === true]);

  const metaBackHandler = () => {
    // handleCopyScriptTour()
    dispatch(setMadsaccnt(false));
  };

  return (
    <div className="integration-container">
      <div className="integration-header-section">
        <span className="integration-header-nav-section">
          <button
            className={`integration-header-nav-button ${
              selectedTab === "Apps" ? "active-integration-tab" : ""
            }`}
            onClick={() => handleTabClick("Apps")}
          >
            Apps
          </button>
          <button disabled className="button-separator"></button>
          <button
            className={`integration-header-nav-button integration-header-nav-button-utm ${
              selectedTab === "Code" ? "active-integration-tab" : ""
            }`}
            onClick={() => handleTabClick("Code")}
          >
            Code
          </button>
        </span>
      </div>
      <div className="integration-body-section" style={{ overflowY: "scroll" }}>
        {selectedTab === "Apps" && (
          <>
            <Popup isOpen={isPopupOpen} onClose={closePopup}>
              <>
                {popupChildren === "Razorpay Integration" ? (
                  <Razorpay
                    signatureKey={signatureKey}
                    setIsPopupOpen={setIsPopupOpen}
                    setPopupChildren={setPopupChildren}
                  />
                ) : popupChildren === "Shopify Integration" ? (
                  <Shopify
                    setIsPopupOpen={setIsPopupOpen}
                    setPopupChildren={setPopupChildren}
                  />
                ) : popupChildren === "WooCommerce Integration" ? (
                  <WooCommerce
                    signatureKey={signatureKey}
                    setIsPopupOpen={setIsPopupOpen}
                    setPopupChildren={setPopupChildren}
                  />
                ) : popupChildren === "Google Ads" ? (
                  <GoogleAds
                    googleCustomers={googleCustomers}
                    googleRefreshToken={googleRefreshToken}
                    setIsPopupOpen={setIsPopupOpen}
                    setPopupChildren={setPopupChildren}
                  />
                ) : popupChildren === "Meta Ads" ? (
                  <MetaAds
                    metaCustomers={metaCustomers}
                    metaAccessToken={metaAccessToken}
                    setIsPopupOpen={setIsPopupOpen}
                    setPopupChildren={setPopupChildren}
                  />
                ) : popupChildren === "Pabbly Integration" ? (
                  <Pabbly
                    setIsPopupOpen={setIsPopupOpen}
                    setPopupChildren={setPopupChildren}
                  />
                ) : popupChildren === "Meta Video Tutorial" ? (
                  <div
                    className="integration-popup-container"
                    style={{
                      height: "600px",
                      width: "920px",
                      padding: "32oi98upx",
                    }}
                  >
                    <iframe
                      id="youtube-video"
                      className="video-player"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                      }}
                      src="https://www.youtube.com/embed/sUEgGsCCQ-g?si=SaXZHyKncEE3cNYf?rel=0"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : popupChildren === "Google Video Tutorial" ? (
                  <div
                    className="integration-popup-container"
                    style={{
                      height: "500px",
                      width: "920px",
                      padding: "32px",
                    }}
                  >
                    <iframe
                      id="youtube-video"
                      className="video-player"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                      }}
                      src="https://www.youtube.com/embed/ror0KKwhISw?si=LVhuWRTmyvEPVgGX?rel=0"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : popupChildren === "meta-utm" ? (
                  <div
                    className="integration-popup-container"
                    style={{
                      height: "500px",
                      width: "920px",
                      padding: "32px",
                    }}
                  >
                    <iframe
                      id="youtube-video"
                      className="video-player"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                      }}
                      src="https://www.youtube.com/embed/3uWtNQ1CYcQ?si=YM-zqbTMjlAHJMxt?rel=0"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : popupChildren === "google-utm" ? (
                  <div
                    className="integration-popup-container"
                    style={{
                      height: "500px",
                      width: "920px",
                      padding: "32px",
                    }}
                  >
                    <iframe
                      id="youtube-video"
                      className="video-player"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                      }}
                      src="https://www.youtube.com/embed/DAhVIbWNXlE?si=RtEqQWHBo8pAtrPw?rel=0"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : popupChildren === "Razorpay Video Tutorial" ? (
                  <div
                    className="integration-popup-container"
                    style={{
                      height: "500px",
                      width: "920px",
                      padding: "32px",
                    }}
                  >
                    <iframe
                      id="youtube-video"
                      className="video-player"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                      }}
                      src="https://www.youtube.com/embed/YJN0FsqIMd8?si=OWuZQWbybd55ahmn?rel=0"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  ""
                )}
              </>
            </Popup>
            {gadsaccnt === true ? (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <button
                    onClick={() => setGadsaccnt(false)}
                    className="back-button"
                  >
                    <IoIosArrowBack /> Back
                  </button>{" "}
                  <IoMdVideocam
                    className="onboard-video-icon onboard-video-icon-google-utm"
                    style={{ position: "unset", float: "none" }}
                    onClick={() => popupHandler("google-utm")}
                  />
                </div>
                <h2 className="integration-app-heading">Google Ads Accounts</h2>

                <div
                  className="integration-app-container-gads"
                  style={{ marginBottom: "80px" }}
                >
                  {googleAdAccounts &&
                    googleAdAccounts.accounts.length > 0 &&
                    googleAdAccounts.accounts.map((gadsaccnt, i) => (
                      <div className="integration-app-cards-gads" key={i}>
                        <h2 style={{ color: "#fff" }}>
                          {gadsaccnt?.accountname}
                        </h2>
                        <p
                          style={{
                            color: "#fff",
                            fontSize: "30px",
                            fontWeight: "600",
                          }}
                        >
                          {gadsaccnt?.accountid}
                        </p>
                        <button
                          className="app-button-reconnect"
                          onClick={() =>
                            listAccessibleCustomers("radio", gadsaccnt?.id)
                          }
                        >
                          Reconnect
                        </button>
                      </div>
                    ))}

                  {googleAdAccounts &&
                    googleAdAccounts.accounts.length < 3 &&
                    [...Array(3 - googleAdAccounts.accounts.length)].map(
                      (_, i) => (
                        <div
                          className="integration-app-cards-gads"
                          style={{ cursor: "pointer" }}
                          onClick={() => listAccessibleCustomers("radio")}
                          key={i}
                        >
                          <img
                            src={googleAdsLogo}
                            alt="google-ads"
                            style={{ width: "45px" }}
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
                            <br /> Google adwords
                          </p>
                          <h2 style={{ color: "#fff", fontSize: "16px" }}>
                            Add an Account
                          </h2>
                          <div className="plus">
                            <img className="plus-icon" src="/Group 2910.svg" />
                          </div>
                        </div>
                      )
                    )}
                </div>
                <h4
                  style={{
                    fontSize: "18px",
                    color: "#fff",
                  }}
                >
                  URL Parameter Google :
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
                        "ad_source=google&ad_id={creative}&campaign_id={campaignid}\n"
                      }
                      {"\n"}
                    </code>
                  </pre>

                  <button onClick={copyGoogleUtm} className="copy-button">
                    <FiCopy scale={0.8} size={22} />
                  </button>
                </div>
              </>
            ) : madsaccnt === true ? (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <button onClick={metaBackHandler} className="back-button">
                    <IoIosArrowBack /> Back
                  </button>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "25px",
                    }}
                  >
                    {" "}
                    <button
                      className="meta-app-button"
                      onClick={() =>
                        (window.location.href = `https://www.facebook.com/v19.0/dialog/oauth?app_id=${import.meta.env.VITE_REACT_APP_APP_ID}&redirect_uri=${import.meta.env.VITE_REACT_APP_FRONT_END_BASE_URL}/integration&config_id=${import.meta.env.VITE_REACT_APP_CONFIG_ID}&response_type=code&override_default_response_type=True`)
                      }
                    >
                      Connect Meta Ads
                    </button>{" "}
                    <IoMdVideocam
                      className="onboard-video-icon onboard-video-icon-meta-utm"
                      style={{ position: "unset", float: "none" }}
                      onClick={() => popupHandler("meta-utm")}
                    />
                  </div>
                </div>

                <h2 className="integration-app-heading">Meta Ads Accounts</h2>

                <div
                  className="integration-app-container-gads"
                  style={{ marginBottom: "80px" }}
                >
                  {integration.metaAccounts &&
                    integration.metaAccounts.accounts.length > 0 &&
                    integration.metaAccounts.accounts.map((madsaccnt, i) => (
                      <div className="integration-app-cards-gads" key={i}>
                        <h2 style={{ color: "#fff" }}>
                          {madsaccnt?.accountname}
                        </h2>
                        <p
                          style={{
                            color: "#fff",
                            fontSize: "18px",
                            fontWeight: "600",
                          }}
                        >
                          {madsaccnt?.accountid}
                        </p>
                      </div>
                    ))}
                </div>
                <h4
                  style={{
                    fontSize: "18px",
                    color: "#fff",
                  }}
                >
                  URL Parameter Facebook :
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
                      {"ad_source=facebook&ad_id={{ad.id}}}\n"}
                      {"\n"}
                    </code>
                  </pre>

                  <button onClick={copyMetaUtm} className="copy-button">
                    <FiCopy scale={0.8} size={22} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "20px",
                  }}
                >
                  <h2
                    className="integration-app-heading"
                    style={{ marginBottom: 0 }}
                  >
                    Ad Tracking Platforms
                  </h2>
                </div>

                <div className="integration-app-container">
                  <div
                    className="integration-app-cards"
                    style={{ position: "relative" }}
                  >
                    <IoMdVideocam
                      className="onboard-video-icon onboard-video-icon-google"
                      onClick={() => popupHandler("Google Video Tutorial")}
                    />
                    <img src={googleAdsLogo} alt="google-ads" />
                    <div className="app-title">Google Ads</div>
                    <div className="app-description">
                      Click to integrate with Google Ads Campaigns
                    </div>
                    <button
                      className="app-button connect-google-button-jride"
                      onClick={connectGoogleAdAccounts}
                    >
                      <span>Connect</span>
                      <FaArrowRightLong />
                    </button>
                  </div>
                  <div
                    className="integration-app-cards"
                    style={{ position: "relative" }}
                  >
                    <IoMdVideocam
                      className="onboard-video-icon onboard-video-icon-meta"
                      onClick={() => popupHandler("Meta Video Tutorial")}
                    />
                    <img src={metaLogo} alt="meta" />
                    <div className="app-title">Meta</div>
                    <div className="app-description">
                      Click here to let us manage your Meta audiences
                    </div>
                    <button
                      className="app-button connect-meta-button-jride"
                      onClick={connectMetaAdAccounts}
                    >
                      <span>Connect</span>
                      <FaArrowRightLong />
                    </button>
                  </div>
                </div>
                <h2 className="integration-app-heading">Payment Processors</h2>
                <div className="integration-app-container">
                  <div
                    className="integration-app-cards"
                    style={{ position: "relative" }}
                  >
                    <IoMdVideocam
                      className="onboard-video-icon onboard-video-icon-google"
                      onClick={() => popupHandler("Razorpay Video Tutorial")}
                    />
                    <img src={razorpayLogo} alt="razorpay" />
                    <div className="app-title">Razorpay</div>
                    <div className="app-description">
                      Click to integrate with Razorpay
                    </div>
                    <button
                      className="app-button"
                      onClick={() => popupHandler("Razorpay Integration")}
                    >
                      <span>Connect</span>
                      <FaArrowRightLong />
                    </button>
                  </div>
                </div>
                <h2 className="integration-app-heading">
                  Stores and Checkouts
                </h2>
                <div className="integration-app-container">
                  <div className="integration-app-cards">
                    <img src={shopifyLogo} alt="shopify" />
                    <div className="app-title">Shopify</div>
                    <div className="app-description">
                      Integrate with our super advanced Shopify App
                    </div>
                    <button
                      className="app-button"
                      onClick={() => popupHandler("Shopify Integration")}
                    >
                      <span>Connect</span>
                      <FaArrowRightLong />
                    </button>
                  </div>
                  <div className="integration-app-cards">
                    <img src={woocommerceLogo} alt="woo-commerce" />
                    <div className="app-title">Woo Commerce</div>
                    <div className="app-description">
                      Integrate with Woo Commerce
                    </div>
                    <button
                      className="app-button"
                      onClick={() => popupHandler("WooCommerce Integration")}
                    >
                      <span>Connect</span>
                      <FaArrowRightLong />
                    </button>
                  </div>
                  <div className="integration-app-cards">
                    <img src={pabblyLogo} alt="woo-commerce" />
                    <div className="app-title">Pabbly</div>
                    <div className="app-description">Integrate with Pabbly</div>
                    <button
                      className="app-button"
                      onClick={() => popupHandler("Pabbly Integration")}
                    >
                      <span>Connect</span>
                      <FaArrowRightLong />
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
        {selectedTab === "Code" && (
          <>
            <Popup isOpen={isPopupOpen} onClose={closePopup}>
              <>
                {popupChildren === "Code Section Video" ? (
                  <div
                    className="integration-popup-container"
                    style={{
                      height: "500px",
                      width: "920px",
                      padding: "32px",
                    }}
                  >
                    <iframe
                      id="youtube-video"
                      className="video-player"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                      }}
                      src="https://www.youtube.com/embed/RvPWNQmNurg?si=Ugezzu5MIw2kvMQ8?rel=0"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  ""
                )}
              </>
            </Popup>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <ul className="integration-app-heading">Steps</ul>
              <IoMdVideocam
                className="onboard-video-icon onboard-video-icon-copy-section-video"
                style={{ position: "unset", float: "none" }}
                onClick={() => popupHandler("Code Section Video")}
              />
            </div>

            <li style={{ fontSize: "18px", color: "#fff" }}>
              Copy your personalized tracking code
            </li>
            <div className="code-container">
              <pre ref={scriptRef} className="code">
                <code>
                  {"<script>\n"}
                  {"  var head = document.head;\n"}
                  {"  var script = document.createElement('script');\n"}
                  {"  script.type = 'text/javascript';\n"}
                  {
                    '  script.src = "https://{DOMAIN}.trackocity.io/{PRODUCT}";\n'
                  }
                  {"  head.appendChild(script);\n"}
                  {"</script>"}
                </code>
              </pre>

              <button onClick={copyScript} className="copy-button">
                <FiCopy scale={0.8} size={22} />
              </button>
            </div>
            <li style={{ fontSize: "18px", color: "#fff" }}>
              Paste Trackocity's tracking code in the header of your website
              just above the closing <br /> &lt;/head&gt; element on every page
              of your website
            </li>
          </>
        )}
      </div>
    </div>
  );
};

export default Integration;
