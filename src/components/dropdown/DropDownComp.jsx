import React, { useEffect, useState } from "react";
import "./styleDrop.css";
import { useDispatch, useSelector } from "react-redux";
import { getAgencyData, setClient } from "../../redux/reducers/agencySlice";
import DropDownHOC from "./DropDownHOC";
import useAgencyHandler from "../../hooks/useAgencyHandler";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  setSelectedCampaign,
  setTrafficPredictive,
} from "../../redux/reducers/predictiveBehaviorSlice";
import { useLocation } from "react-router-dom";
import {
  setClickHandling,
  setExpandedByPosition,
  setSelectedTableProducts,
  setWindowAttribution,
  updateToggleState,
} from "../../redux/reducers/tableDataSlice";
import {
  setSalesFilterText,
  setSalesFilterType,
  setTrafficSourceSalesJourney,
} from "../../redux/reducers/trafficSourceSlice";
import { clearTableCompareData } from "../../redux/reducers/tableCompareDataSlice";
import { setCompareDate } from "../../redux/reducers/dateSlice";
import {
  setFilterText,
  setSelectedAdList,
} from "../../redux/reducers/tableDataSlice";

const DropDownComp = () => {
  const workSpaceId = localStorage.getItem("t_workSpaceId");
  const [isOpen, setIsOpen] = useState(false);

  const queryClient = useQueryClient();

  const dispatch = useDispatch();
  const { reRenderPage } = useAgencyHandler();

  const location = useLocation();
  const isReportingPage = location.pathname === "/reportingpage";

  const { agencyAccounts, currentClient, loading, error } = useSelector(
    (state) => state.agency
  );

  const { journey } = useSelector((state) => state.journeySlice);
  const { journeyView } = useSelector((state) => state.table);

  useEffect(() => {
    async function setClientAccount() {
      try {
        if (agencyAccounts.length === 0) {
          dispatch(getAgencyData());
        }
        await agencyAccounts;
        const findAccount = await agencyAccounts?.find(
          (acc) => acc?.workspace === workSpaceId
        );
        if (findAccount) {
          if (typeof findAccount?.isleadgen == "boolean") {
            localStorage.setItem("isleadgen", findAccount?.isleadgen);
          } else if (typeof findAccount?.islead == "boolean") {
            localStorage.setItem("isleadgen", findAccount?.islead);
          }
          dispatch(setClient(findAccount));
        }
      } catch (error) {
        console.log("error");
      }
    }

    if (!currentClient) {
      setClientAccount();
    } else {
      if (typeof currentClient?.islead == "boolean") {
        localStorage.setItem("isleadgen", currentClient.islead);
      } else if (typeof currentClient?.isleadgen == "boolean") {
        localStorage.setItem("isleadgen", currentClient.isleadgen);
      }
    }
  }, [dispatch, agencyAccounts, currentClient]);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (workspaceId) => {
    const selectedAccount = agencyAccounts.find(
      (account) => account.workspace === workspaceId
    );
    if (selectedAccount) {
      if (typeof selectedAccount?.isleadgen == "boolean") {
        localStorage.setItem("isleadgen", selectedAccount?.isleadgen);
      } else if (typeof selectedAccount?.islead == "boolean") {
        localStorage.setItem("isleadgen", selectedAccount?.islead);
      }
      // setClearConnected(true);
      localStorage.setItem("clearConnect", true);
      localStorage.removeItem("refreshcalled");
      dispatch(setClient(selectedAccount));
      reRenderPage();
      setIsOpen(false);
    }
  };

  // Add useEffect to watch for workspace changes
  useEffect(() => {
    const prevWorkspace = localStorage.getItem("prevWorkspace");

    if (currentClient?.workspace && prevWorkspace !== currentClient.workspace) {
      localStorage.setItem("prevWorkspace", currentClient.workspace);
      dispatch(setTrafficPredictive("all"));
      dispatch(setSelectedCampaign("all"));
      dispatch(setExpandedByPosition({}));
      // dispatch(setFilterText(""));
      // dispatch(setSelectedAdList("campaign"));
      if (isReportingPage) {
        dispatch(setFilterText(""));
        dispatch(setSelectedAdList("campaign"));
        dispatch(setSalesFilterText(""));
        dispatch(setSalesFilterType(null));
        dispatch(setTrafficSourceSalesJourney("All"));
        dispatch(setSelectedTableProducts(null));
        dispatch(updateToggleState(false));
        dispatch(setCompareDate([]));
        dispatch(clearTableCompareData());
        dispatch(setClickHandling("paid"));
        dispatch(setWindowAttribution("null"));
        if (journeyView === "sales") {
          queryClient.invalidateQueries({
            queryKey: ["salesJourneydata"],
            exact: false,
          });
        }
        //  else
        if (journeyView === "journey") {
          queryClient.invalidateQueries({
            queryKey: ["customerJourneydata"],
            exact: false,
          });
        }
        // else {
        //   dispatch(setFilterText(""));
        //   dispatch(setSelectedAdList("campaign"));
        // }
      }
      if (location.pathname === "/reporting-heat-map") {
        queryClient.invalidateQueries({
          queryKey: ["demographicData"],
          exact: false,
        });
      }
      if (location.pathname === "/creatives") {
        // localStorage.removeItem("creativeCards");
        // localStorage.removeItem("tableColumnConfig");
      }

      // 🚀 Refetch all queries when components mount
      queryClient.removeQueries();
      queryClient.refetchQueries();
    }
  }, [currentClient?.workspace]);

  return (
    <div className="custom-dropdown-container">
      <div className="custom-dropdown-header" onClick={toggleDropdown}>
        {currentClient?.name || "Select Client"}
        <span className={`dropdown-arrow ${isOpen ? "open" : ""}`}></span>
      </div>
      {isOpen && (
        <ul className="custom-dropdown-list">
          {loading && <li>Accounts loading...</li>}
          {!loading &&
            agencyAccounts
              .filter((acc) => acc.workspace !== currentClient?.workspace)
              .map((acc) => (
                <li
                  key={acc.workspace}
                  onClick={() => handleOptionClick(acc.workspace)}
                >
                  {acc.name}
                </li>
              ))}
        </ul>
      )}
    </div>
  );
};

export default DropDownHOC(DropDownComp);
