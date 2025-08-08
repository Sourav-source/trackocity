import React, { useEffect, useState } from "react";
import CommonTableDropdown from "../../components/CommonTableDropdown";
import http from "../../services/api/http";
import { useDispatch, useSelector } from "react-redux";
import { fetchProfileData } from "../../redux/reducers/profileDataSlice";

const Pricing = () => {
  const [selectedPlan, setSelectedPlan] = useState("basic");
  const [selectedPageView, setSelectedPageView] = useState("1L");
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchProfileData());
  }, []);

  const { profileData } = useSelector((state) => state.profile);

  const pageViewOptions = [
    { value: "1L", label: "Page View Upto 1L" },
    { value: "4L", label: "Page View 1L to 4L" },
    { value: "10L", label: "Page View 4L to 10L" },
    { value: "10L+", label: "Page View 10L+" },
  ];

  // Calculate prices based on selected page view
  const getPlanPrice = (basePrice) => {
    const multiplier =
      selectedPageView === "1L"
        ? 0
        : selectedPageView === "4L"
        ? 2000
        : selectedPageView === "10L"
        ? 4000
        : selectedPageView === "10L+"
        ? 6000
        : 0;
    return basePrice + multiplier;
  };

  const pricingOptions = [
    { value: "basic", label: "Basic" },
    { value: "standard", label: "Standard" },
    { value: "pro", label: "Pro" },
    { value: "enterprise", label: "Enterprise" },
  ];

  const planDetails = {
    basic: {
      name: "Basic",
      price: `₹${getPlanPrice(9999).toLocaleString("en-IN")}`,
      isRecommended: false,
      accessDetails: [
        "Dashboard",
        "ROI Analysis",
        "Event Tracking",
        "Ad Spend Optimization",
        "Advance Reporting",
        "Conversion API",
        "Creative Insights",
        "Data Export",
        "Multi-Touch Attribution",
        "Chat Support",
      ],
    },
    standard: {
      name: "Standard",
      price: `₹${getPlanPrice(16999).toLocaleString("en-IN")}`,
      isRecommended: true,
      accessDetails: [
        "Dashboard",
        "ROI Analysis",
        "Event Tracking",
        "Ad Spend Optimization",
        "Advance Reporting",
        "Conversion API",
        "Creative Insights",
        "Data Export",
        "Multi-Touch Attribution",
        "Chat Support",
      ],
    },
    pro: {
      name: "Pro",
      price: `₹${getPlanPrice(26999).toLocaleString("en-IN")}`,
      isRecommended: false,
      accessDetails: [
        "Dashboard",
        "ROI Analysis",
        "Event Tracking",
        "Ad Spend Optimization",
        "Advance Reporting",
        "Conversion API",
        "Creative Insights",
        "Data Export",
        "Multi-Touch Attribution",
        "Chat Support",
      ],
    },
    enterprise: {
      name: "Enterprise",
      price: "Custom",
      isRecommended: false,
      accessDetails: [
        "Dashboard",
        "ROI Analysis",
        "Event Tracking",
        "Ad Spend Optimization",
        "Advance Reporting",
        "Conversion API",
        "Creative Insights",
        "Data Export",
        "Multi-Touch Attribution",
        "Chat Support",
      ],
    },
  };

  const handlePlanChange = (event) => {
    setSelectedPlan(event.target.value);
  };

  const handlePageViewChange = (event) => {
    setSelectedPageView(event.target.value);
  };

  const currentPlan = planDetails[selectedPlan];

  const [subsSessionId, setSubsSessionId] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isSubscribed = localStorage.getItem("isSubscribed");

  // const loadCashfreeSDK = () => {
  //   return new Promise((resolve, reject) => {
  //     if (window.Cashfree) {
  //       resolve(); // SDK already loaded
  //       return;
  //     }

  //     const script = document.createElement("script");
  //     // Use the correct production SDK URL
  //     script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
  //     script.async = true;
  //     script.onload = () => {
  //       if (window.Cashfree) {
  //         resolve();
  //       } else {
  //         reject(new Error("Cashfree SDK loaded but not available"));
  //       }
  //     };
  //     script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
  //     document.head.appendChild(script);
  //   });
  // };

  // const initiateCashfreePayment = async (sessionId = null) => {
  //   // Clear previous messages
  //   setPaymentMessage("");
  //   setMessageType("");
  //   setIsLoading(true);

  //   // Use provided sessionId or state sessionId
  //   const currentSessionId = sessionId || subsSessionId;

  //   // Validate session ID
  //   if (!currentSessionId || !currentSessionId.trim()) {
  //     setPaymentMessage("Please enter a subscription session ID");
  //     setMessageType("error");
  //     setIsLoading(false);
  //     return;
  //   }

  //   try {
  //     // Load Cashfree SDK if not already loaded
  //     if (!window.Cashfree) {
  //       await loadCashfreeSDK();
  //     }

  //     // Initialize Cashfree
  //     let cashfree;

  //     // Method 1: Try as constructor (v3 SDK)
  //     try {
  //       cashfree = new window.Cashfree({
  //         mode: "production", // Use "sandbox" for testing, "production" for live
  //       });
  //     } catch (constructorError) {
  //       console.log("Constructor approach failed, trying function approach");
  //       // Method 2: Try as function (v2 SDK)
  //       try {
  //         cashfree = window.Cashfree({
  //           mode: "production",
  //         });
  //       } catch (functionError) {
  //         // Method 3: Direct access (older versions)
  //         cashfree = window.Cashfree;
  //       }
  //     }

  //     console.log("Cashfree instance created:", cashfree);
  //     console.log("Available methods:", Object.getOwnPropertyNames(cashfree));

  //     // Execute subscription checkout with enhanced redirect handling
  //     const checkoutOptions = {
  //       subsSessionId: currentSessionId.trim(),
  //       redirectTarget: "_blank", // or "_blank" for new window     or _self
  //       // Add callback URLs for different scenarios
  //       onSuccess: (data) => {
  //         console.log("Payment successful:", data);
  //         setPaymentMessage("Payment completed successfully!");
  //         setMessageType("success");
  //         // Optional: Redirect to success page
  //         setTimeout(() => {
  //           window.location.href = "https://app.trackocity.io/reportingpage";
  //         }, 2000);
  //       },
  //       onFailure: (error) => {
  //         console.log("Payment failed:", error);
  //         setPaymentMessage(
  //           "Payment failed: " + (error.message || "Unknown error")
  //         );
  //         setMessageType("error");
  //         // Optional: Redirect to failure page
  //         setTimeout(() => {
  //           window.location.href = "https://app.trackocity.io/reportingpage";
  //         }, 2000);
  //       },
  //       onCancel: (data) => {
  //         console.log("Payment cancelled:", data);
  //         setPaymentMessage("Payment was cancelled by user.");
  //         setMessageType("error");
  //         // Redirect back to current page or specific cancelled page
  //         setTimeout(() => {
  //           window.location.href = "https://app.trackocity.io/reportingpage";
  //         }, 2000);
  //       },
  //     };

  //     console.log("Checkout options:", checkoutOptions);

  //     // Try different method names based on SDK version
  //     let result;

  //     if (typeof cashfree.subscriptionsCheckout === "function") {
  //       result = await cashfree.subscriptionsCheckout(checkoutOptions);
  //     } else if (typeof cashfree.subscriptionCheckout === "function") {
  //       result = await cashfree.subscriptionCheckout(checkoutOptions);
  //     } else if (typeof cashfree.checkout === "function") {
  //       // For regular checkout, modify options
  //       result = await cashfree.checkout({
  //         sessionId: currentSessionId.trim(),
  //         redirectTarget: "_self",
  //         onSuccess: checkoutOptions.onSuccess,
  //         onFailure: checkoutOptions.onFailure,
  //         onCancel: checkoutOptions.onCancel,
  //       });
  //     } else {
  //       throw new Error("No suitable checkout method found in Cashfree SDK");
  //     }

  //     console.log("Checkout result:", result);

  //     if (result && result.error) {
  //       setPaymentMessage(result.error.message || "Payment failed");
  //       setMessageType("error");
  //     } else {
  //       setPaymentMessage("Payment initiated successfully!");
  //       setMessageType("success");
  //     }
  //   } catch (error) {
  //     console.error("Error with Cashfree SDK:", error);
  //     console.error("Error stack:", error.stack);

  //     // More specific error handling
  //     if (error.message.includes("subsSessionId")) {
  //       setPaymentMessage("Invalid subscription session ID format");
  //     } else if (error.message.includes("network")) {
  //       setPaymentMessage("Network error. Please check your connection.");
  //     } else {
  //       setPaymentMessage("Payment initiation failed: " + error.message);
  //     }
  //     setMessageType("error");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const createNewSubscription = async () => {
    setIsLoading(true);
    setPaymentMessage("");
    setMessageType("");

    try {
      // Step 1: Prepare subscription data
      const subscriptionData = {
        subscription_id: `Sub_${Date.now()}`, // Generate unique ID
        customer_details: {
          customer_email:
            profileData && profileData.email ? profileData.email : "",
          customer_phone:
            profileData && profileData.phone ? profileData.phone : "",
          customer_name:
            profileData && profileData.name ? profileData.name : "",
        },
        plan_details: {
          plan_id: "Basic_Immediate_001", // Updated to use your production plan ID
          // plan_quantity: 1, // Add quantity
        },
        subscription_first_charge_amount: 180,
        authorization_details: {
          authorization_type: "charge", // ✅ THIS IS THE KEY
          authorization_amount: 180,
          authorization_amount_refund: false, // ✅ Don't refund
          // auth_type: "preauth", // or "charge"
          payment_methods: ["card", "upi", "netbanking"],
          authorization_note: "Trackocity subscription - immediate charge",
        },
        subscription_meta: {
          return_url: "https://stagging.trackocity.io/reportingpage", // MUST be HTTPS - handles all scenarios
          cancel_url: "https://stagging.trackocity.io/reportingpage", // Specific cancel URL
          notification_channel: ["EMAIL", "SMS"],
        },
      };

      console.log("Creating subscription with data:", subscriptionData);

      // Step 2: API call to create subscription using http utility
      const response = await http.post(
        `/trackocitypayment/payment_link`,
        subscriptionData
      );

      if (response.status === 200) {
        const { data } = response;
        console.log("Subscription created:", data);

        // Step 3: Extract cf_subscription_id and validate
        // const cfSubscriptionId = data.cf_subscription_id;

        // console.log("Cashfree Subscription ID:", cfSubscriptionId);

        // if (!cfSubscriptionId) {
        //   throw new Error(
        //     "No cf_subscription_id received from subscription creation"
        //   );
        // }

        // Step 4: Fetch subscription details from Cashfree
        // const cashfreeResponse = await http.get(
        //   `/trackocitypayment/payment_link`
        // );

        // if (!cashfreeResponse.ok) {
        //   throw new Error(
        //     `Failed to fetch subscription details: ${cashfreeResponse.status}`
        //   );
        // }

        // const cashfreeData = await cashfreeResponse.json();
        // console.log("Cashfree subscription details:", cashfreeData);

        // // Step 5: Extract auth link and redirect
        // const authLink = cashfreeData.subscription?.authLink;

        // if (!authLink) {
        //   throw new Error(
        //     "No auth link received from Cashfree subscription details"
        //   );
        // }

        // Set subscription status in localStorage
        // localStorage.setItem("isSubscribed", "true");

        // Success message
        // const successMessage =
        //   "Subscription created successfully. Redirecting to payment...";
        // setPaymentMessage(successMessage);
        // setMessageType("success");

        // // Store subscription session ID if needed
        // const sessionId =
        //   data.subscription_session_id || data.sessionId || data.session_id;
        // if (sessionId) {
        //   setSubsSessionId(sessionId);
        // }

        // Redirect to auth link
        // console.log("Redirecting to auth link:", authLink);
        window.location.href = data;
      } else {
        throw new Error("Failed to create subscription");
      }
    } catch (error) {
      console.error("Error creating subscription:", error);

      // Set subscription status to false on error
      // localStorage.setItem("isSubscribed", "false");

      // Handle error message similar to your pattern
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to create subscription";

      setPaymentMessage(errorMessage);
      setMessageType("error");

      // Optional: Show toast notification if you have the toastSetter function
      // toastSetter("error", errorMessage);

      setIsLoading(false);
      throw error; // Re-throw if needed for parent component handling
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#1b1c1e",
        backgroundImage:
          'url("https://d1yei2z3i6k35z.cloudfront.net/3217907/66336fc3b9160_Group2876.webp")',
        backgroundSize: "cover",
        color: "white",
      }}
    >
      {/* Header */}
      <div
        style={{
          backgroundColor: "black",
          padding: "20px",
        }}
      >
        <img
          src="/Trackocity-5---Favicon.png"
          alt="Trackocity"
          style={{
            marginLeft: "30px",
            height: "40px",
            width: "40px",
          }}
        />
      </div>

      {/* Header Text */}
      <div
        style={{
          textAlign: "center",
          marginTop: "100px",
        }}
      >
        <h1
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: "50px",
            fontWeight: "700",
            marginBottom: "19px",
          }}
        >
          Simple Pricing for Powerful Insights
        </h1>
        <p
          style={{
            fontFamily: "Lato, sans-serif",
            fontSize: "26px",
            fontWeight: "600",
            marginBottom: "47px",
          }}
        >
          Get full access to all features for one affordable price.
        </p>
      </div>

      {/* Page View Selection */}
      <div
        style={{
          maxWidth: "600px",
          margin: "0 auto 50px auto",
          padding: "0 20px",
        }}
      >
        <CommonTableDropdown
          label="Select Your Page View"
          options={pageViewOptions}
          selectedValue={selectedPageView}
          onChange={handlePageViewChange}
          wrapperStyle={{
            marginBottom: "30px",
          }}
          labelStyle={{
            display: "block",
            marginBottom: "15px",
            fontSize: "24px",
            fontWeight: "700",
            color: "#fff",
            textAlign: "center",
            fontFamily: "Lato, sans-serif",
          }}
          style={{
            width: "100%",
            padding: "15px 20px",
            fontSize: "18px",
            border: "2px solid rgba(255, 255, 255, 0.25)",
            borderRadius: "10px",
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            color: "white",
            cursor: "pointer",
            backdropFilter: "blur(5px)",
          }}
        />
      </div>

      {/* Plan Selection */}
      <div
        style={{
          maxWidth: "600px",
          margin: "0 auto 50px auto",
          padding: "0 20px",
        }}
      >
        {/* <CommonTableDropdown
          label="Select Your Plan"
          options={pricingOptions}
          selectedValue={selectedPlan}
          onChange={handlePlanChange}
          wrapperStyle={{
            marginBottom: '30px'
          }}
          labelStyle={{
            display: 'block',
            marginBottom: '15px',
            fontSize: '24px',
            fontWeight: '700',
            color: '#fff',
            textAlign: 'center',
            fontFamily: 'Lato, sans-serif'
          }}
          style={{
            width: '100%',
            padding: '15px 20px',
            fontSize: '18px',
            border: '2px solid rgba(255, 255, 255, 0.25)',
            borderRadius: '10px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            cursor: 'pointer',
            backdropFilter: 'blur(5px)'
          }}
        /> */}
      </div>

      {/* All Plans Display */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "30px",
          margin: "50px auto",
          maxWidth: "1800px",
          padding: "0 20px",
        }}
      >
        {Object.keys(planDetails).map((planKey) => {
          const plan = planDetails[planKey];
          return (
            <div
              key={planKey}
              style={{
                width: "400px",
                minHeight: "700px",
                borderRadius: "20px",
                background:
                  "linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%)",
                boxShadow: "24px 21px 64.9px 8px rgba(0, 0, 0, 0.25)",
                backdropFilter: "blur(5.6px)",
                border: plan.isRecommended ? "3px solid #ffeb3b" : "none",
                position: "relative",
                padding: "20px",
              }}
            >
              {/* Recommended Badge */}
              {plan.isRecommended && (
                <div
                  style={{
                    position: "absolute",
                    top: "-15px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    backgroundColor: "#ffeb3b",
                    color: "#000",
                    padding: "8px 20px",
                    borderRadius: "20px",
                    fontSize: "14px",
                    fontWeight: "700",
                    fontFamily: "Lato, sans-serif",
                  }}
                >
                  Highly Recommended
                </div>
              )}

              {/* Plan Header */}
              <div style={{ textAlign: "center", paddingTop: "40px" }}>
                <h2
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: "30px",
                    fontWeight: "700",
                    marginBottom: "20px",
                    background:
                      "linear-gradient(91deg, #ff7b00 0.3%, #c7cb00 92.64%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {plan.name}
                </h2>

                <div
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: "40px",
                    fontWeight: "700",
                    marginBottom: plan.price !== "Custom" ? "20px" : "20px",
                  }}
                >
                  {plan.price}
                  {plan.price !== "Custom" && (
                    <>
                      <span style={{ fontSize: "24px", fontWeight: "500" }}>
                        /month
                      </span>
                      <span style={{ fontSize: "25px", fontWeight: "600" }}>
                        {" "}
                        +{" "}
                      </span>
                      <span style={{ fontSize: "24px", fontWeight: "500" }}>
                        Tax
                      </span>
                    </>
                  )}
                </div>

                <div
                  style={{
                    width: "80%",
                    height: "2px",
                    backgroundColor: "#fff",
                    margin: "0 auto",
                  }}
                ></div>
              </div>

              {/* Plan Features */}
              <div
                style={{
                  padding: "30px 20px",
                  fontFamily: "Lato, sans-serif",
                }}
              >
                <h3
                  style={{
                    fontSize: "24px",
                    fontWeight: "700",
                    marginBottom: "20px",
                    textAlign: "center",
                  }}
                >
                  Features Included
                </h3>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "15px",
                  }}
                >
                  {plan.accessDetails.map((feature, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        fontSize: "16px",
                        fontWeight: "400",
                        lineHeight: "1.5",
                      }}
                    >
                      <div
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          backgroundColor: "#ff7b00",
                          marginRight: "10px",
                          flexShrink: 0,
                        }}
                      ></div>
                      {feature}
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  style={{
                    display: "flex",
                    width: "100%",
                    padding: "12px 20px",
                    margin: "30px auto 0",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: "18px",
                    fontWeight: "700",
                    color: "#fff",
                    borderRadius: "50px",
                    backgroundColor: "#ff7b00",
                    border: "none",
                    boxShadow: "0px 14px 56.9px 0px rgba(0, 0, 0, 0.3)",
                    cursor: "pointer",
                    fontFamily: "Lato, sans-serif",
                    transition: "transform 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.target.style.transform = "scale(1.05)")
                  }
                  onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
                  onClick={createNewSubscription}
                >
                  {plan.price === "Custom"
                    ? "Contact Sales"
                    : "Start Your Trial"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Text */}
      <div
        style={{
          textAlign: "center",
          marginTop: "80px",
          paddingBottom: "40px",
          fontFamily: "Lato, sans-serif",
          fontSize: "26px",
          fontWeight: "600",
        }}
      >
        <p style={{ marginBottom: "10px" }}>No credit card required</p>
        <p>Experience the full power of Trackocity today</p>
      </div>

      {/* Questions Section */}
      <div
        style={{
          position: "relative",
          borderRadius: "10px",
          border: "0.5px solid rgba(255, 255, 255, 0.25)",
          maxWidth: "1319px",
          height: "221px",
          margin: "200px auto 50px auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "10px",
            background:
              "radial-gradient(54.34% 74.89% at 50.04% 19%, rgba(255, 123, 0, 0.81) 0%, #1b1c1e 100%)",
            filter: "blur(43.85px)",
            zIndex: 1,
          }}
        ></div>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            textAlign: "center",
            fontFamily: "Montserrat, sans-serif",
            fontSize: "30px",
            fontWeight: "700",
          }}
        >
          <p>Have questions? We're here to help.</p>
          <p
            style={{
              fontFamily: "Lato, sans-serif",
              fontSize: "40px",
              fontWeight: "500",
              margin: "10px 0",
            }}
          >
            trackocity101@gmail.com
          </p>
          <p
            style={{
              fontFamily: "Lato, sans-serif",
              fontSize: "40px",
              fontWeight: "500",
            }}
          >
            +91 9413453720
          </p>
        </div>
      </div>

      {/* Payment Methods */}
      <div
        style={{
          margin: "40px auto 100px auto",
          maxWidth: "1320px",
          height: "222px",
          borderRadius: "10px",
          background:
            "linear-gradient(135deg, rgba(44, 39, 39, 0) 0%, rgba(255, 255, 255, 0.336) 100%)",
          boxShadow: "24px 21px 64.9px 8px rgba(0, 0, 0, 0.25)",
          backdropFilter: "blur(5.6px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <h3
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: "40px",
            fontWeight: "700",
            marginBottom: "10px",
            textAlign: "center",
          }}
        >
          Payment Methods
        </h3>
        <p
          style={{
            fontFamily: "Lato, sans-serif",
            fontSize: "26px",
            fontWeight: "500",
            textAlign: "center",
            marginBottom: "40px",
          }}
        >
          Secure and Flexible Payment Options
        </p>
        <div
          style={{
            display: "flex",
            gap: "30px",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <img
            src="visa-logo-png-2018.png"
            alt="Visa"
            style={{ height: "40px" }}
          />
          <img
            src="google-pay-icon.png"
            alt="Google Pay"
            style={{ height: "40px" }}
          />
          <img src="bhim-app-icon.png" alt="BHIM" style={{ height: "40px" }} />
          <img
            src="razorpay-icon.png"
            alt="Razorpay"
            style={{ height: "40px" }}
          />
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          margin: "40px",
          fontSize: "12px",
          color: "gray",
          marginBottom: "40px",
        }}
      >
        <p>© 2024 Trackocity Services Pvt. Ltd | All Rights Reserved</p>
        <p>Privacy Policy Terms & Conditions</p>
      </div>
    </div>
  );
};

export default Pricing;
