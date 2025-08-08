import { RouterProvider } from "react-router-dom";
import { router } from "./lib/routes.jsx";
import { ToastContainer } from "./components";
import { useEffect, useState } from "react";
import "./index.css";
// import Joyride from "react-joyride";
import { useSelector, useDispatch } from "react-redux";
// import { stopTour } from "./redux/reducers/joyrideSlice";
import { resourceUseage } from "./services/api/resourceApis";
import {
  setFilterText,
  setSelectedAdList,
} from "./redux/reducers/tableDataSlice.js";
import { selectCurrentPlan, updatePlan } from "./redux/reducers/subscriptionSlice.js";
import { fetchResourceUsage } from "./redux/reducers/resourceUsageSlice.js";
import useRefreshCount from "./hooks/useRefreshCount.js";
import UpdatePopup from "./components/UpdatePopup/UpdatePopup.jsx";

const clearLocalStorageValues = () => {
  // Read the persisted state from localStorage
  const persistedState = localStorage.getItem("persist:trackocity");
  localStorage.removeItem("gadsaccnt");
  localStorage.removeItem("madsaccnt");
  localStorage.removeItem("metaAccessToken");
  localStorage.removeItem("metaCustomers");
  // localStorage.removeItem("refreshcalled");

  if (persistedState) {
    try {
      // Parse the persisted state
      const state = JSON.parse(persistedState);

      // Remove the parts of the state you want to clear
      delete state.auth;
      delete state.table;
      delete state.profile;
      delete state.graphData;
      delete state.dashboardGraphData;
      delete state.dashboardMetricData;
      delete state.integration;
      delete state.dashboardTrafficData;
      delete state.googleAdAccounts;

      // Only keep the parts you want to preserve
      const newState = JSON.stringify(state);

      localStorage.setItem("persist:trackocity", newState);
    } catch (error) {
      console.log("Failed to parse or modify persisted state", error);
    }
  }
};

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      clearLocalStorageValues();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    // Cleanup event listener on component unmount
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);


  const { refreshCount, workSpaceId } = useRefreshCount()

  useEffect(() => {
    if (workSpaceId && (!refreshCount || isNaN(refreshCount))) {
      dispatch(fetchResourceUsage()).unwrap().then((res) => {
        if (res.status === 200) {
          if (res?.data?.plan?.toString()) {
            dispatch(updatePlan({ planId: res.data.plan.toString() }))
          }
        }
        else {
          dispatch(updatePlan({ planId: '2' }))
        }
        let refreshedValue = Math.round(parseFloat(res?.data?.data));
        if (
          isNaN(refreshedValue) ||
          isNaN(localStorage.getItem("refreshcalled"))
        ) {
          refreshedValue = 0;
          console.log(
            "read from local storage",
            localStorage.getItem("refreshcalled")
          );
        }
        localStorage.setItem("refreshcalled", refreshedValue);
      }).catch((error) => {
        if (error) {
          console.log('error 111', error)
          dispatch(updatePlan({ planId: 2 }))
        }
      });
    }
  }, [workSpaceId]);

  useEffect(() => {
    if (window.location.pathname !== "/reportingpage") {
      dispatch(setFilterText(""));
      dispatch(setSelectedAdList("campaign"));
    }
  }, [dispatch]);

  console.log(isNaN(localStorage.getItem("refreshcalled")));


  // show logout popup when there are new updates
  const is_logout = useSelector(state => state.resourceUsage?.data?.data?.is_logout)
  const shouldShowUpdatePopup = is_logout === false;

  return (
    <>
      <ToastContainer />
      {/* {runTour && (
        <Joyride
          steps={steps}
          styles={{
            options: {
              arrowColor: "#e3ffeb",
              backgroundColor: "#e3ffeb",
              overlayColor: "rgba(79, 26, 0, 0.4)",
              primaryColor: "#ff7b00",
              textColor: "#000",
            },
          }}
          run={runTour}
          callback={(data) => {
            if (data.status === "finished" || data.status === "skipped") {
              dispatch(stopTour());
            }
          }}
          continuous={true} // Make it continuous if you want
          showProgress={true} // Optional: Show a progress indicator
          showSkipButton={true} // Optional: Show a skip button
          disableOverlay={true} // Optional: Disable the overlay
          spotlightClicks={true} // Optional: Spotlight clicks
          showBeacon={false}
        />
      )} */}
      {shouldShowUpdatePopup && <UpdatePopup />}
      <RouterProvider router={router} />
    </>
  );
}

export default App;
