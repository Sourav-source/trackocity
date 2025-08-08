// src/components/Integration/CodeTab.js

import React, { useEffect, useRef, useState } from "react";
import { FiCopy } from "react-icons/fi";
import { IoMdVideocam } from "react-icons/io";
import { getIntegration } from "../../services/api/integrationApis";
import { toastSetter } from "../../components/ToastContainer";
import { useSelector } from "react-redux";
// import { startTour } from "../../redux/reducers/joyrideSlice";

const CodeTab = (props) => {
  const {
    // isPopupOpen,
    // setIsPopupOpen,
    // popupChildren,
    // setPopupChildren,
    // dispatch,
    popupHandler,
  } = props;
  const { currentClient } = useSelector((state) => state.agency);
  console.log(currentClient);

  // State variables to hold product ID and subdomain
  const [productId, setProductId] = useState(null);
  const [subDomain, setSubDomain] = useState(null);
  const scriptRef = useRef(null); // Reference for the script code element
  const shopifyscriptRef = useRef(null);

  // Effect to fetch integration details when the component mounts
  useEffect(() => {
    getIntegration().then((res) => {
      // Set product ID and subdomain if available in the response
      if (res && res.productid !== null) {
        setProductId(res.productid);
      }
      if (res && res.subdomain !== null) {
        setSubDomain(res.subdomain);
      }
    });
  }, [currentClient]);

  const copyPersonalScript = () => {
    const scriptText =
      "<!-- Trackocity Pixel Starts -->\n" +
      "\n" +
      "<script>\n" +
      "   var head = document.head;\n" +
      "   var script = document.createElement('script');\n" +
      "   script.type = 'module';\n" +
      `   script.id = "__trackocity_lead_gen__";\n` +
      `   script.src = "https://${subDomain}.trackocity.io/${productId}";\n` +
      "   head.appendChild(script);\n" +
      "</script>\n" +
      "\n" +
      "<!-- Trackocity Pixel Ends -->";

    // Create a temporary textarea to facilitate copying to clipboard
    const tempTextarea = document.createElement("code");
    tempTextarea.value = scriptText; // Set the properly formatted script
    document.body.appendChild(tempTextarea); // Append to the body
    tempTextarea.select(); // Select the textarea content
    document.execCommand("copy"); // Execute copy command
    document.body.removeChild(tempTextarea); // Remove the textarea after copying

    const infoMessage = "Script copied to clipboard!";
    toastSetter("info", infoMessage);
  };

  // Function to copy the generated tracking script to clipboard
  const copyScript = () => {
    const scriptText =
      "<!-- Trackocity Pixel Starts -->\n" +
      "\n" +
      "<script>\n" +
      "   var head = document.head;\n" +
      "   var script = document.createElement('script');\n" +
      "   script.type = 'module';\n" +
      `   script.src = "https://${subDomain}.trackocity.io/${productId}";\n` +
      "   head.appendChild(script);\n" +
      "</script>\n" +
      "\n" +
      "<!-- Trackocity Pixel Ends -->";

    // Create a temporary textarea to facilitate copying to clipboard
    const tempTextarea = document.createElement("textarea");
    tempTextarea.value = scriptText; // Set the properly formatted script
    document.body.appendChild(tempTextarea); // Append to the body
    tempTextarea.select(); // Select the textarea content
    document.execCommand("copy"); // Execute copy command
    document.body.removeChild(tempTextarea); // Remove the textarea after copying

    const infoMessage = "Script copied to clipboard!";
    toastSetter("info", infoMessage);
  };

  const copyShopifyScript = () => {
    const scriptText =
      "async function loadCustomScript() {\n" +
      "   try {\n" +
      `      const module = await import("https://${subDomain}.trackocity.io/${productId}");\n\n` +
      "      const handleEvent = module.callInfoDataFunction;\n\n" +
      '      if (typeof handleEvent === "function") {\n' +
      "         initializePixel(handleEvent);\n" +
      "      } else {\n" +
      '         console.log("callInfoDataFunction is not a function");\n' +
      "      }\n" +
      "   } catch (error) {\n" +
      '      console.log("Error loading module:", error);\n' +
      "   }\n" +
      "}\n\n" +
      "analytics.subscribe('page_viewed', (event) => {\n" +
      "  loadCustomScript();\n" +
      "});\n\n" +
      "function initializePixel(handleEvent) {\n" +
      "   analytics.subscribe('product_added_to_cart', (event) => {\n" +
      "      handleEvent(event);\n" +
      "   });\n" +
      "   analytics.subscribe('checkout_completed', (event) => {\n" +
      "      handleEvent(event);\n" +
      "   });\n" +
      "   analytics.subscribe('product_removed_from_cart', (event) => {\n" +
      "      handleEvent(event);\n" +
      "   });\n" +
      "   analytics.subscribe('input_blurred', (event) => {\n" +
      "      handleEvent(event);\n" +
      "   });\n" +
      "   analytics.subscribe('form_submitted', (event) => {\n" +
      "      handleEvent(event);\n" +
      "   });\n" +
      "   analytics.subscribe('cart_viewed', (event) => {\n" +
      "      handleEvent(event);\n" +
      "   });\n" +
      "   analytics.subscribe('product_viewed', (event) => {\n" +
      "      handleEvent(event);\n" +
      "   });\n" +
      "}";

    // Create a temporary textarea to facilitate copying to clipboard
    const tempTextarea = document.createElement("textarea");
    tempTextarea.value = scriptText; // Set the properly formatted script
    document.body.appendChild(tempTextarea); // Append to the body
    tempTextarea.select(); // Select the textarea content
    document.execCommand("copy"); // Execute copy command
    document.body.removeChild(tempTextarea); // Remove the textarea after copying
    const infoMessage = "Shopify script copied to clipboard!";
    toastSetter("info", infoMessage);
  };

  // Function to copy Shopify cart script
  const copyShopifyCart = () => {
    const scriptText =
      "<!-- Trackocity Pixel Starts -->\n" +
      "\n" +
      "<script>\n" +
      "   const fetchShopifyCart = async () => {\n" +
      "      try {\n" +
      "         const response = await fetch(`/cart.js`);\n" +
      "         if (!response.ok) {\n" +
      "            return null;\n" +
      "         }\n\n" +
      "         const cart = await response.json();\n\n" +
      "         const cartItems = cart?.items?.map((item) => ({\n" +
      "            product_id: item?.product_id,\n" +
      "            product_title: item?.product_title,\n" +
      "            quantity: item?.quantity,\n" +
      "            variant_id: item?.variant_id,\n" +
      "         })) || [];\n\n" +
      "         return {\n" +
      "            items: cartItems,\n" +
      "            item_count: cart?.item_count || 0,\n" +
      "         };\n" +
      "      } catch (error) {\n" +
      '         console.log("Error fetching Shopify cart:", error.message);\n' +
      "         return null;\n" +
      "      }\n" +
      "   };\n\n" +
      "   const sendData = async (bodyData, url) => {\n" +
      "      try {\n" +
      "         const cartData = await fetchShopifyCart();\n\n" +
      "         if (!cartData) {\n" +
      "            return;\n" +
      "         }\n\n" +
      "         bodyData.jsonBody.cart = cartData;\n\n" +
      "         const response = await fetch(url, {\n" +
      '            method: "POST",\n' +
      "            headers: {\n" +
      '               "Content-Type": "application/json",\n' +
      '               sessionId: bodyData?.jsonBody?.sessionid || "",\n' +
      "            },\n" +
      "            body: JSON.stringify(bodyData),\n" +
      "         });\n\n" +
      "         if (!response.ok) {\n" +
      "            throw new Error(`API call failed with status ${response.status}`);\n" +
      "         }\n\n" +
      "         const responseData = await response.json();\n\n" +
      "      } catch (error) {\n" +
      '         console.log("Error sending data to API:", error.message);\n' +
      "      }\n" +
      "   };\n\n" +
      "   const isValidEvent = (event) => {\n" +
      "      return (\n" +
      "         event?.data &&\n" +
      '         typeof event?.data?.eventType === "string" &&\n' +
      '         event.data.eventType === "__trackocity-savecart_" &&\n' +
      "         event?.data?.bodyData &&\n" +
      '         typeof event.data.url === "string"\n' +
      "      );\n" +
      "   };\n\n" +
      "   const handlePostMessage = (event) => {\n" +
      "      if (isValidEvent(event)) {\n" +
      "         const { bodyData, url } = event.data;\n" +
      "         sendData(bodyData, url);\n" +
      "      }\n" +
      "   };\n\n" +
      '   window.addEventListener("message", handlePostMessage);\n' +
      "</script>\n" +
      "\n" +
      "<!-- Trackocity Pixel Ends -->";

    // Copying logic
    const textArea = document.createElement("textarea");
    textArea.value = scriptText;
    document.body.appendChild(textArea);

    // Select and copy the text
    textArea.select();
    document.execCommand("copy");

    // Remove the textarea after copying
    document.body.removeChild(textArea);

    const infoMessage = "Script copied to clipboard!";
    toastSetter("info", infoMessage);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <ul className="integration-app-heading">Legacy</ul>
        {/* Video icon to trigger popup for tutorial video */}
        <IoMdVideocam
          className="onboard-video-icon onboard-video-icon-copy-section-video"
          style={{ position: "unset", float: "none" }}
          onClick={() => popupHandler("Code Section Video")} // Handle video popup
        />
      </div>

      {/* Instruction to copy tracking code */}
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Copy your personalized tracking code
      </li>
      <div className="code-container">
        {/* Display the generated tracking script */}
        <pre ref={scriptRef} className="code">
          <code>
            {"<!-- Trackocity Pixel Starts -->\n"}
            {"\n"}
            {"<script>\n"}
            {"  var head = document.head;\n"}
            {"  var script = document.createElement('script');\n"}
            {"  script.type = 'module';\n"}
            {`  script.src = "https://${subDomain}.trackocity.io/${productId}";\n`}
            {"  head.appendChild(script);\n"}
            {"</script>\n"}
            {"\n"}
            {"<!-- Trackocity Pixel Ends -->"}
          </code>
        </pre>

        {/* Button to copy the script to clipboard */}
        <button onClick={copyScript} className="copy-button">
          <FiCopy scale={0.8} size={22} />
        </button>
      </div>
      {/* Instruction for pasting the tracking code */}
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Paste Trackocity's tracking code in the header of your website just
        above the closing <br /> <code>&lt;/head&gt;</code> element on every
        page of your website
      </li>

      <div style={{ margin: "50px 0" }} />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <ul className="integration-app-heading">
          Shopify Checkout Extensibility
        </ul>
        {/* Video icon to trigger popup for tutorial video */}
        {/* <IoMdVideocam
          className="onboard-video-icon onboard-video-icon-copy-section-video"
          style={{ position: "unset", float: "none" }}
          onClick={() => popupHandler("Code Section Video")} // Handle video popup      SHOPIFY VIDEO NO LINK SO COMMENTED
        /> */}
      </div>

      {/* Instruction to copy tracking code */}
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Copy your personalized tracking code
      </li>
      <div className="code-container">
        {/* Display the generated tracking script */}
        <pre ref={shopifyscriptRef} className="code">
          <code>
            {"async function loadCustomScript() {\n"}
            {"  try {\n"}
            {`    const module = await import("https://${subDomain}.trackocity.io/${productId}");\n`}
            {"\n"}
            {"    const handleEvent = module.callInfoDataFunction;\n"}
            {"\n"}
            {'    if (typeof handleEvent === "function") {\n'}
            {"      initializePixel(handleEvent);\n"}
            {"    } else {\n"}
            {'      console.log("callInfoDataFunction is not a function");\n'}
            {"    }\n"}
            {"  } catch (error) {\n"}
            {'    console.log("Error loading module:", error);\n'}
            {"  }\n"}
            {"}\n"}
            {"\n"}
            {"analytics.subscribe('page_viewed', (event) => {\n"}
            {"  loadCustomScript();\n"}
            {"});\n"}
            {"\n"}
            {"function initializePixel(handleEvent) {\n"}
            {"  analytics.subscribe('product_added_to_cart', (event) => {\n"}
            {"    handleEvent(event);\n"}
            {"  });\n"}
            {"  analytics.subscribe('checkout_completed', (event) => {\n"}
            {"    handleEvent(event);\n"}
            {"  });\n"}
            {
              "  analytics.subscribe('product_removed_from_cart', (event) => {\n"
            }
            {"    handleEvent(event);\n"}
            {"  });\n"}
            {"  analytics.subscribe('input_blurred', (event) => {\n"}
            {"    handleEvent(event);\n"}
            {"  });\n"}
            {"  analytics.subscribe('form_submitted', (event) => {\n"}
            {"    handleEvent(event);\n"}
            {"  });\n"}
            {"  analytics.subscribe('cart_viewed', (event) => {\n"}
            {"    handleEvent(event);\n"}
            {"  });\n"}
            {"  analytics.subscribe('product_viewed', (event) => {\n"}
            {"    handleEvent(event);\n"}
            {"  });\n"}
            {"}\n"}
          </code>
        </pre>

        {/* Button to copy the script to clipboard */}
        <button onClick={copyShopifyScript} className="copy-button">
          <FiCopy scale={0.8} size={22} />
        </button>
      </div>

      {/* Instruction for pasting the tracking code */}
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Go to <strong>Settings</strong> &gt; <strong>Checkout</strong> &gt;{" "}
        <strong>Customer Event</strong> &gt; <strong>Custom Pixel</strong>
      </li>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: "8rem",
        }}
      >
        <ul className="integration-app-heading">Shopify Theme</ul>
        {/* Video icon to trigger popup for tutorial video */}
        {/* <IoMdVideocam
          className="onboard-video-icon onboard-video-icon-copy-section-video"
          style={{ position: "unset", float: "none" }}
          onClick={() => popupHandler("Code Section Video")} // Handle video popup      SHOPIFY VIDEO NO LINK SO COMMENTED
        /> */}
      </div>
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Copy your personalized tracking code
      </li>

      <div className="code-container">
        {/* Display the generated tracking script */}
        <pre ref={shopifyscriptRef} className="code">
          <code>
            {`<!-- Trackocity Pixel Starts -->

  <script>
  const fetchShopifyCart = async () => {
    try {
      const response = await fetch('/cart.js');
      if (!response.ok) {
        return null;
      }

      const cart = await response.json();

      const cartItems = cart?.items?.map((item) => ({
        product_id: item?.product_id,
        product_title: item?.product_title,
        quantity: item?.quantity,
        variant_id: item?.variant_id,
      })) || [];

      return {
        items: cartItems,
        item_count: cart?.item_count || 0,
      };
    } catch (error) {
      console.log('Error fetching Shopify cart:', error.message);
      return null;
    }
  };

  const sendData = async (bodyData, url) => {
    try {
      const cartData = await fetchShopifyCart();

      if (!cartData) {
        return;
      }

      bodyData.jsonBody.cart = cartData;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          sessionId: bodyData?.jsonBody?.sessionid || '',
        },
        body: JSON.stringify(bodyData),
      });

      if (!response.ok) {
        throw new Error(\`API call failed with status \${response.status}\`);
      }

      const responseData = await response.json();
    } catch (error) {
      console.log('Error sending data to API:', error.message);
    }
  };

  const isValidEvent = (event) => {
    return (
      event?.data &&
      typeof event?.data?.eventType === 'string' &&
      event.data.eventType === '__trackocity-savecart_' &&
      event?.data?.bodyData &&
      typeof event.data.url === 'string'
    );
  };

  const handlePostMessage = (event) => {
    if (isValidEvent(event)) {
      const { bodyData, url } = event.data;
      sendData(bodyData, url);
    }
  };

  window.addEventListener('message', handlePostMessage);
  </script>

<!-- Trackocity Pixel Ends -->`}
          </code>
        </pre>

        {/* Button to copy the script to clipboard */}
        <button onClick={copyShopifyCart} className="copy-button">
          <FiCopy scale={0.8} size={22} />
        </button>
      </div>
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Paste Trackocity's tracking code in the header of your website just
        above the closing <br /> <code>&lt;/body&gt;</code> element on every
        page of your website
      </li>

      <div style={{ margin: "50px 0" }} />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <ul className="integration-app-heading">Lead Gen</ul>
        {/* Video icon to trigger popup for tutorial video */}
        {/* <IoMdVideocam
          className="onboard-video-icon onboard-video-icon-copy-section-video"
          style={{ position: "unset", float: "none" }}
          onClick={() => popupHandler("Code Section Video")} // Handle video popup
        /> */}
      </div>

      {/* Instruction to copy tracking code */}
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Copy your personalized tracking code
      </li>
      <div className="code-container">
        {/* Display the generated tracking script */}
        <pre ref={scriptRef} className="code">
          <code>
            {"<!-- Trackocity Pixel Starts -->\n"}
            {"\n"}
            {"<script>\n"}
            {"  var head = document.head;\n"}
            {"  var script = document.createElement('script');\n"}
            {"  script.type = 'module';\n"}
            {`  script.id = "__trackocity_lead_gen__";\n`}
            {`  script.src = "https://${subDomain}.trackocity.io/${productId}";\n`}
            {"  head.appendChild(script);\n"}
            {"</script>\n"}
            {"\n"}
            {"<!-- Trackocity Pixel Ends -->"}
          </code>
        </pre>

        {/* Button to copy the script to clipboard */}
        <button onClick={copyPersonalScript} className="copy-button">
          <FiCopy scale={0.8} size={22} />
        </button>
      </div>
      {/* Instruction for pasting the tracking code */}
      <li style={{ fontSize: "18px", color: "#fff" }}>
        Paste Trackocity's tracking code in the header of your website just
        above the closing <br /> <code>&lt;/head&gt;</code> element on every
        page of your website
      </li>
    </div>
  );
};

export default CodeTab;
