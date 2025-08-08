import React, { useState, Suspense } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./styles.css";
import { userLogout } from "../../services/api/authApis";
import { FaSignOutAlt } from "react-icons/fa";
const SwitchPlans = React.lazy(() => import("./SwitchPlans"))



const ProfileDropDown = () => {
  const [profileIcon, setProfileIcon] = useState(false);
  const navigate = useNavigate();
  const location = useLocation(); // Get the current path

  const showClient = localStorage.getItem("t_agency_id");

  const handleProfileClick = () => {
    setProfileIcon((prev) => !prev);
  };

  const handleProfilebtnClick = () => {
    setProfileIcon(false);
    navigate("/profile");
  };

  const handleClientbtnClick = () => {
    setProfileIcon(false);
    navigate("/client-profile");
  };

  const signOutHandler = () => {
    userLogout();
    navigate("/sign-in");
  };

  const isProfilePage = location.pathname === "/profile"; // Check if on the profile page
  const isLocal = window?.location?.href?.includes("stagging.trackocity.io") || window.location.href.includes("http://localhost:"); // Check if on the profile page



  return (
    <div className="icon">
      <img
        alt="profile-icon"
        className="profile-icon"
        src="Client.png"
        onClick={handleProfileClick}
      />

      {profileIcon && showClient && (
        <div className="dropdown-client">
          {!isProfilePage && (
            <button onClick={handleProfilebtnClick} className="toggle-btn-one">
              Profile
            </button>
          )}
          <button onClick={handleClientbtnClick} className="toggle-btn-two">
            Client
          </button>
          <button onClick={signOutHandler} className="toggle-btn-three">
            Sign Out <FaSignOutAlt color="red" style={{ marginLeft: "66px" }} />
          </button>
          {isLocal &&
            <Suspense fallback={<div>Loading...</div>}>
              <SwitchPlans />
            </Suspense>
          }
        </div>
      )}

      {profileIcon && !showClient && (
        <div className="dropdown-client">
          {!isProfilePage && (
            <button onClick={handleProfilebtnClick} className="toggle-single">
              Profile
            </button>
          )}
          <button onClick={signOutHandler} className="toggle-btn-three">
            Sign Out <FaSignOutAlt color="red" style={{ marginLeft: "66px" }} />
          </button>
          {isLocal && <Suspense fallback={<div>Loading...</div>}>
            <SwitchPlans />
          </Suspense>}
        </div>
      )}
    </div>
  );
};

export default React.memo(ProfileDropDown);




