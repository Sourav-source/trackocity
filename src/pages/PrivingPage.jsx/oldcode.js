import React, { useState,useEffect } from "react";
import { useSelector } from "react-redux";
import "./styles.css";
import GradientSlider from "./../../components/Slider/GradientSlider";

const planOneAccess = [
  {
    image: "disc.svg",
    text: "Page Views Up to 100K",
  },
  {
    image: "disc.svg",
    text: "Users: 1",
  },
  {
    image: "disc.svg",
    text: "Workspaces: 1",
  },
  {
    image: "disc.svg",
    text: "Historical Data: Access to 1 year of data",
  },
];
const planOneAccessTwo = [
  {
    image: "disc.svg",
    text: "Page Views Up to 500K",
  },
  {
    image: "disc.svg",
    text: "Users: 3",
  },
  {
    image: "disc.svg",
    text: "Workspaces: 5",
  },
  {
    image: "disc.svg",
    text: "Historical Data: Access to 2 year of data",
  },
];

const planTwoAccess = [
  {
    image: "disc.svg",
    text: "Dashboard",
  },
  {
    image: "disc.svg",
    text: "ROI Analysis",
  },
  {
    image: "disc.svg",
    text: "Event Tracking",
  },
  {
    image: "disc.svg",
    text: "Traffic & Session",
  },
  {
    image: "disc.svg",
    text: "Ad Spend Optimization",
  },
  {
    image: "disc.svg",
    text: "Advanced Reporting",
  },
  {
    image: "disc.svg",
    text: "Data Export",
  },
  {
    image: "disc.svg",
    text: "Chat Support",
  },
];
const planTwoAccessTwo = [
  {
    image: "disc.svg",
    text: "Everything in Standard Plan",
  },
  {
    image: "disc.svg",
    text: "Conversion API",
  },
  {
    image: "disc.svg",
    text: "Multi-Touch Attribution",
  },
  {
    image: "disc.svg",
    text: "User Journey",
  },
  {
    image: "disc.svg",
    text: "Phone Support",
  },
  {
    image: "disc.svg",
    text: "Dedicated Onboarding Member",
  },
];

function Pricing() {
  const { profileData } = useSelector((state) => state.profile);
  console.log(profileData ? profileData : "No profile data available");

  const [subsSessionId, setSubsSessionId] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loadCashfreeSDK = () => {
    return new Promise((resolve, reject) => {
      if (window.Cashfree) {
        resolve(); // SDK already loaded
        return;
      }

      const script = document.createElement("script");
      // Use the correct production SDK URL
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.async = true;
      script.onload = () => {
        if (window.Cashfree) {
          resolve();
        } else {
          reject(new Error("Cashfree SDK loaded but not available"));
        }
      };
      script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
      document.head.appendChild(script);
    });
  };

  const initiateCashfreePayment = async () => {
    // Clear previous messages
    setPaymentMessage("");
    setMessageType("");
    setIsLoading(true);

    // Validate session ID
    if (!subsSessionId.trim()) {
      setPaymentMessage("Please enter a subscription session ID");
      setMessageType("error");
      setIsLoading(false);
      return;
    }

    try {
      // Load Cashfree SDK if not already loaded
      if (!window.Cashfree) {
        await loadCashfreeSDK();
      }

      // Try different initialization approaches
      let cashfree;

      // Method 1: Try as constructor
      try {
        cashfree = new window.Cashfree({
          mode: "production", // Use "sandbox" for testing, "production" for live
        });
      } catch (constructorError) {
        console.log("Constructor approach failed, trying function approach");
        // Method 2: Try as function
        cashfree = window.Cashfree({
          mode: "production",
        });
      }

      console.log("Cashfree instance created:", cashfree);
      console.log("Available methods:", Object.getOwnPropertyNames(cashfree));

      // Execute subscription checkout with the correct method
      const checkoutOptions = {
        subsSessionId: subsSessionId.trim(),
        redirectTarget: "_self",
        paymentMethods: {
          // Explicitly specify payment methods
          upi: true,
          card: true,
          netbanking: true,
          wallet: true,
        },
      };

      console.log("Checkout options:", checkoutOptions);

      const result = await cashfree.subscriptionsCheckout(checkoutOptions);

      console.log("Checkout result:", result);

      if (result && result.error) {
        setPaymentMessage(result.error.message || "Payment failed");
        setMessageType("error");
      } else {
        setPaymentMessage("Payment initiated successfully!");
        setMessageType("success");
      }
    } catch (error) {
      console.error("Error with Cashfree SDK:", error);
      console.error("Error stack:", error.stack);
      setPaymentMessage("Payment initiation failed: " + error.message);
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  const createNewSubscription = async () => {
    try {
      // Step 1: Create Subscription
      const webhookUrl = ""
        // "https://e868-2405-201-900f-1029-c542-b073-8fb7-a9b5.ngrok-free.app/api/cashfree/webhook";
      const subscriptionData = {
        subscription_id: `Sub_${Date.now()}`, // Generate unique ID
        // webhook_url: webhookUrl, // Use your production webhook URL
        customer_details: {
          customer_name: profileData?.name || "Trial User",
          customer_email: profileData?.email || "testtrial@example.com",
          customer_phone: profileData?.phone || "7908814450",
        },
        plan_details: {
          plan_id: "Basic432", // Updated to use your production plan ID
          plan_quantity: 1, // Add quantity
        },
        authorization_details: {
          authorization_amount: 1,
          authorization_amount_refund: true,
          auth_type: "preauth", // Changed from emandate
          payment_methods: ["card", "upi", "netbanking"],
          authorization_note: "Authorization for Trackocity subscription",
        },
        subscription_meta: {
          return_url: "", // MUST be HTTPS
          // notify_url: "https://c7db-2409-40e1-10c4-f1d1-4426-51b8-aba-ccae.ngrok-free.app/api/cashfree/webhook",
          notification_channel: ["EMAIL", "SMS"],
        },
      };

      // API call to create subscription
      const subscriptionResponse = await fetch(
        "http://localhost:3001/api/create-subscription", // Update this to your production backend URL
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(subscriptionData),
        }
      );

      const subscriptionResult = await subscriptionResponse.json();

      if (!subscriptionResponse.ok) {
        throw new Error(
          subscriptionResult.message || "Failed to create subscription"
        );
      }

      console.log("Subscription created:", subscriptionResult);

      // Step 2: Use session ID directly
      const sessionId = subscriptionResult.subscription_session_id;
      console.log("Session ID:", sessionId);

      // Automatically set the session ID and initiate payment
      if (sessionId) {
        setSubsSessionId(sessionId);
        // You can optionally auto-trigger payment here
        await initiateCashfreePayment();
      } else {
        throw new Error("No session ID received from subscription creation");
      }
    } catch (error) {
      console.error("Error creating subscription:", error);
      setPaymentMessage("Failed to create subscription: " + error.message);
      setMessageType("error");
    }
  };

  // // Sub_1748860193836
  // const getSubscriptionStatus = async (subscriptionId) => {
  //   try {
  //     // Make sure subscriptionId is a string
  //     const id = String(subscriptionId);
  //     console.log("Using subscription ID:", id);

  //     const res = await fetch(
  //       `http://localhost:3001/api/subscription/${id}/status`
  //     );

  //     if (!res.ok) {
  //       const errorData = await res.json();
  //       console.error("API Error:", errorData);
  //       return;
  //     }

  //     const data = await res.json();
  //     console.log("Subscription Status:", data);
  //   } catch (error) {
  //     console.error("Network Error:", error);
  //   }
  // };
  // const getPaymentHistory = async (subscriptionId) => {
  //   const res = await fetch(
  //     `http://localhost:3001/api/subscription/${subscriptionId}/payments`
  //   );
  //   const data = await res.json();
  //   console.log("Payment History:", data);
  // };

  //***************************************************************************//
  // Razorpay integration
  const [isLoadding, setIsLoadding] = useState(false);
  const [planId] = useState("plan_QdslZoIbukYyzW"); // Replace with your actual plan ID from dashboard
  const [customerData, setCustomerData] = useState({
    email: "test@example.com",
    phone: "9999999999",
  });
  const [status, setStatus] = useState("");
  const [subscriptionId, setSubscriptionId] = useState("");

  // Load Razorpay script
//   useEffect(() => {
//     const script = document.createElement("script");
//     script.src = "https://checkout.razorpay.com/v1/checkout.js";
//     script.async = true;
//     document.body.appendChild(script);

//     return () => {
//       if (document.body.contains(script)) {
//         document.body.removeChild(script);
//       }
//     };
//   }, []);

//   const createSubscription = async () => {
//     if (!customerData.email || !customerData.phone) {
//       setStatus("❌ Please fill email and phone");
//       return;
//     }

//     if (!planId || planId === "plan_your_plan_id") {
//       setStatus(
//         "❌ Please update planId with your actual Plan ID from Razorpay dashboard"
//       );
//       return;
//     }

//     try {
//       setIsLoading(true);
//       setStatus("🔄 Creating subscription...");

//       // Call your backend API to create subscription
//       const response = await fetch(
//         "http://localhost:5000/create-subscription",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             plan_id: planId,
//             customer_email: customerData.email,
//             customer_phone: customerData.phone,
//           }),
//         }
//       );

//       const data = await response.json();

//       if (response.ok && data.success) {
//         setStatus("✅ Subscription created! Opening checkout...");
//         setSubscriptionId(data.subscription_id);
//         console.log("Subscription created:", data.subscription);

//         // Open Razorpay checkout
//         setTimeout(() => openRazorpayCheckout(data.subscription), 500);
//       } else {
//         setStatus(
//           "❌ Error: " + (data.error || "Failed to create subscription")
//         );
//       }
//     } catch (error) {
//       setStatus("❌ Network error: " + error.message);
//       console.error("Error:", error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const openRazorpayCheckout = (subscription) => {
//     if (!window.Razorpay) {
//       setStatus("❌ Razorpay SDK not loaded. Please refresh the page.");
//       return;
//     }

//     const options = {
//       key: "rzp_test_wb0RjOqIkQSC8v", // Your test key
//       subscription_id: subscription.id, // This MUST be the exact ID from Razorpay
//       name: "Daily Subscription Service",
//       description: "Daily Subscription - ₹1/day recurring",
//       image: "",
//       handler: function (response) {
//         console.log("✅ Payment successful:", response);
//         setStatus(`🎉 Success! 
// Subscription ID: ${response.razorpay_subscription_id}
// Payment ID: ${response.razorpay_payment_id}
// Signature: ${response.razorpay_signature}`);

//         // Here you can call your backend to verify payment
//         // verifyPayment(response);
//       },
//       prefill: {
//         email: customerData.email,
//         contact: customerData.phone,
//       },
//       theme: {
//         color: "#3399cc",
//       },
//       modal: {
//         ondismiss: function () {
//           setStatus("⚠️ Payment cancelled by user");
//         },
//       },
//     };

//     try {
//       const rzp = new window.Razorpay(options);
//       rzp.on("payment.failed", function (response) {
//         console.log("❌ Payment failed:", response.error);
//         setStatus(`❌ Payment Failed: ${response.error.description}`);
//       });

//       rzp.open();
//     } catch (error) {
//       setStatus("❌ Error opening Razorpay checkout: " + error.message);
//       console.error("Checkout error:", error);
//     }
//   };

//   // Optional: Verify payment on backend
//   const verifyPayment = async (paymentData) => {
//     try {
//       const response = await fetch("http://localhost:5000/verify-payment", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(paymentData),
//       });

//       const result = await response.json();
//       if (result.success) {
//         console.log("Payment verified successfully");
//       }
//     } catch (error) {
//       console.error("Payment verification error:", error);
//     }
//   };
  //***************************************************************************//

  return (
    <>
      <div className="pricing">
        <div className="header">
          <img className="image" src="/Trackocity-5---Favicon.png"></img>
        </div>
        <div className="header-text">
          <p className="header-one">Simple Pricing for Powerful Insights</p>
          <p className=" header-two">
            Get full access to all features for one affordable price.
          </p>
        </div>
        {/* <GradientSlider /> */}
        
        <div className="plan">
          <div className="plan-one">
            <p className="plan-head">Standard Plan</p>
            <p className="plan-cost">
              ₹5,999<span className="mon">/mon</span>{" "}
              <span className="plus-pricing">+</span>{" "}
              <span className="tax">Tax</span>
            </p>

            <p className="plan-line"></p>
            <div className="plan-access">
              <p className="access-text"> Access Details</p>
              <div className="plan-listOne">
                {planOneAccess.map((item) => (
                  <div className="list" key={item.text}>
                    <img src={item.image}></img>
                    <div>{item.text}</div>
                  </div>
                ))}
              </div>
              <div className="feature-access">
                <p className="features-text">Features</p>
                <div className="plan-listTwo">
                  {planTwoAccess.map((item) => (
                    <div className="list" key={item.text}>
                      <img src={item.image}></img>
                      <div>{item.text}</div>
                    </div>
                  ))}
                </div>
                <button className="button">Start Your Trial</button>
              </div>
            </div>
          </div>
          <div className="plan-two">
            <p className="plan-head">Growth Plan</p>
            <p className="plan-cost">
              ₹15,999<span className="mon">/mon</span>{" "}
              <span className="plus-pricing">+</span>{" "}
              <span className="tax">Tax</span>
            </p>

            <p className="plan-line"></p>
            <div className="plan-access">
              <p className="access-text"> Access Details</p>
              <div className="plan-listOne">
                {planOneAccessTwo.map((item) => (
                  <div className="list" key={item.text}>
                    <img src={item.image}></img>
                    <div>{item.text}</div>
                  </div>
                ))}
              </div>
              <div className="feature-access">
                <p className="features-text">Features</p>
                <div className="plan-listTwo">
                  {planTwoAccessTwo.map((item) => (
                    <div className="list" key={item.text}>
                      <img src={item.image}></img>
                      <div>{item.text}</div>
                    </div>
                  ))}
                </div>
                <button className="buttonTwo" 
                onClick={createNewSubscription}
                >
                  Buy now
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="text">
          <p className="bottom">No credit card required</p>
          <p>Experience the full power of Trackocity today</p>
        </div>
      </div>
      <div>
        <div className="secondPricing">
          <div className="questions"></div>
          <div className="main-questions">
            <p>Have questions? We're here to help.</p>
            <p className="emaill">trackocity101@gmail.com</p>
            <p className="number">+91 9413453720</p>
          </div>
        </div>
      </div>
      <div className="payment">
        <p className="payment-text">Payment Methods</p>
        <p className="payment-texttwo">Secure and Flexible Payment Options</p>
        <div className="payment-options">
          <img src="visa-logo-png-2018.png"></img>
          <img src="google-pay-icon.png"></img>
          <img src="bhim-app-icon.png"></img>
          <img src="razorpay-icon.png"></img>
        </div>
      </div>

      <div className="pricing-end">
        <p>© 2024 Trackocity Services Pvt. Ltd | All Rights Reserved</p>
        <p>Privacy Policy Terms & Conditions</p>
      </div>

      

    </>
  );
}

export default Pricing;


{/* <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4"> */}
        // <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-4xl">
          // <div className="mb-8">
          //   <h2 className="text-3xl font-bold text-gray-800 mb-2">
          //     Cashfree Subscriptions Checkout
          //   </h2>
          // </div>

          // <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          //   {/* Left side - Session ID input */}
          //   <div className="lg:col-span-2">
          //     <div className="mb-6">
          //       <h4 className="text-xl font-semibold text-gray-600 mb-4">
          //         Subscription Session ID
          //       </h4>
          //       <textarea
          //         value={subsSessionId}
          //         onChange={(e) => setSubsSessionId(e.target.value)}
          //         className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          //         placeholder="Enter your subscription session ID here..."
          //       />
          //     </div>

          //     {/* Payment message */}
          //     {paymentMessage && (
          //       <div
          //         className={`p-4 rounded-lg ${
          //           messageType === "error"
          //             ? "bg-red-100 border border-red-400 text-red-700"
          //             : "bg-green-100 border border-green-400 text-green-700"
          //         }`}
          //       >
          //         {paymentMessage}
          //       </div>
          //     )}
          //   </div>

            // {/* Right side - Checkout card */}
            // <div className="lg:col-span-1">
            //   <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            //     <div className="p-6">
            //       <h5 className="text-xl font-bold text-gray-800 mb-6">
            //         Subscription Checkout
            //       </h5>

            //       <div className="border-t border-gray-200 pt-6">
            //         <button
            //           // onClick={initiateCashfreePayment}
            //           disabled={isLoading}
            //           className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-all duration-200 ${
            //             isLoading
            //               ? "bg-gray-400 cursor-not-allowed"
            //               : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 hover:shadow-lg"
            //           }`}
            //         >
            //           {isLoading ? (
            //             <div className="flex items-center justify-center">
            //               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            //               Processing...
            //             </div>
            //           ) : (
            //             "Proceed to Payment"
            //           )}
            //         </button>
            //       </div>
            //       <button
            //         onClick={() => getSubscriptionStatus("Sub_1748674126765")}
            //       >
            //         Get Subscription Status
            //       </button>
//                   <button
//                     onClick={() => getPaymentHistory("Sub_1748674126765")}
//                   >
//                     Paymet History
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
// </div>

    //    <div style={{ maxWidth: '400px', margin: '20px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
    //   <h2>🔄 Daily Subscription - ₹1/day</h2>
      
    //   <div style={{ marginBottom: '15px' }}>
    //     <label>Email:</label>
    //     <input
    //       type="email"
    //       placeholder="Enter your email"
    //       value={customerData.email}
    //       onChange={(e) => setCustomerData({...customerData, email: e.target.value})}
    //       style={{ width: '100%', padding: '8px', margin: '5px 0', border: '1px solid #ccc', borderRadius: '4px' }}
    //     />
    //   </div>

    //   <div style={{ marginBottom: '15px' }}>
    //     <label>Phone:</label>
    //     <input
    //       type="tel"
    //       placeholder="Enter your phone"
    //       value={customerData.phone}
    //       onChange={(e) => setCustomerData({...customerData, phone: e.target.value})}
    //       style={{ width: '100%', padding: '8px', margin: '5px 0', border: '1px solid #ccc', borderRadius: '4px' }}
    //     />
    //   </div>

    //   <button 
    //     // onClick={createSubscription} 
    //     disabled={isLoadding}
    //     style={{ 
    //       width: '100%', 
    //       padding: '12px', 
    //       backgroundColor: isLoadding ? '#ccc' : '#007bff', 
    //       color: 'white', 
    //       border: 'none', 
    //       borderRadius: '4px', 
    //       fontSize: '16px',
    //       cursor: isLoadding ? 'not-allowed' : 'pointer'
    //     }}
    //   >
    //     {isLoadding ? '🔄 Processing...' : '💳 Subscribe Now'}
    //   </button>

    //   {status && (
    //     <div style={{ 
    //       marginTop: '15px', 
    //       padding: '12px', 
    //       backgroundColor: '#f8f9fa', 
    //       border: '1px solid #dee2e6', 
    //       borderRadius: '4px',
    //       whiteSpace: 'pre-line',
    //       fontSize: '14px'
    //     }}>
    //       {status}
    //     </div>
    //   )}

    //   {subscriptionId && (
    //     <div style={{ 
    //       marginTop: '10px', 
    //       padding: '8px', 
    //       backgroundColor: '#d4edda', 
    //       border: '1px solid #c3e6cb', 
    //       borderRadius: '4px',
    //       fontSize: '12px'
    //     }}>
    //       <strong>Subscription ID:</strong> {subscriptionId}
    //     </div>
    //   )}

    //   <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
    //     <p><strong>📋 Test Instructions:</strong></p>
    //     <ul style={{ paddingLeft: '20px' }}>
    //       <li>Card: 4111 1111 1111 1111</li>
    //       <li>Expiry: Any future date</li>
    //       <li>CVV: Any 3 digits</li>
    //       <li>Check console for webhook events</li>
    //     </ul>
        
    //     <p style={{ marginTop: '10px' }}><strong>⚙️ Setup Required:</strong></p>
    //     <ul style={{ paddingLeft: '20px' }}>
    //       <li>Update planId with your Plan ID</li>
    //       <li>Start backend server</li>
    //       <li>Run ngrok http 5000</li>
    //       <li>Add webhook URL in Razorpay</li>
    //     </ul>
    //   </div>
    // </div>