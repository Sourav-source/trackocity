import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sidebar, Menu, MenuItem, SubMenu } from "react-pro-sidebar";
import { Link } from "react-router-dom";
import "./styles.css";
import { Outlet } from "react-router-dom";

import {
  dashboardLogo,
  dashboardLogoDark,
  integrationLogo,
  integrationLogoDark,
  reportingLogo,
  reportingLogoDark,
  trackocityLogo,
  creativeLogoDark,
  setupLogo,
  setupLogoDark,
  behaviourlogo,
  behaviourlogodark,
} from "../../assets";
import { useDispatch, useSelector } from "react-redux";
import {
  setFilterText,
  setSelectedAdList,
} from "../../redux/reducers/tableDataSlice";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";

const SideBar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState(null);
  const [activeSubMenu, setActiveSubMenu] = useState(null);
  const [collapsed, setCollapsed] = useState(true);
  const [lastDashboardPath, setLastDashboardPath] = useState("/dashboard"); // Store last dashboard path
  const { hasAccess } = useFeatureAccess();

  // Check if current path is dashboard-related
  const isDashboardPath = location.pathname === "/dashboard" || location.pathname === "/reporting-heat-map" || location.pathname === "/ai-insights"

  const All_Routes = [
    {
      label: "Dashboard",
      icon: dashboardLogo,
      iconDark: dashboardLogoDark,
      path: "/dashboard",
      subItems: [
        { label: "Overview", path: "/dashboard" },
        { label: "Demographics", path: "/reporting-heat-map" },
        { label: "AI Insights", path: "/ai-insights" },
      ],
    },
    {
      label: "Reporting",
      icon: reportingLogo,
      iconDark: reportingLogoDark,
      path: "/reportingpage",
    },
    {
      label: "Creatives",
      icon: creativeLogoDark,
      iconDark: "Group 3077 dark.png",
      path: "/creatives",
    },
    {
      label: "Behaviour",
      icon: behaviourlogo,
      iconDark: behaviourlogodark,
      path: "/predictivebehaviour",
    },
    {
      label: "Integration",
      icon: integrationLogo,
      iconDark: integrationLogoDark,
      path: "/integration",
    },
    {
      label: "Settings",
      icon: setupLogo,
      iconDark: setupLogoDark,
      path: "/settings",
    },
  ];

  // checking if plan has access to route or not
  const menuData = All_Routes.reduce((acc, route) => {
    if (hasAccess(route.label.toUpperCase())) {
      if (Array.isArray(route.subItems)) {
        route.subItems = route.subItems.filter((sub_route) => {
          let subRoute = `${route.label.toUpperCase()}_${sub_route.label.toUpperCase()}`;

          // remove white space if there is any
          const cleanedStr = subRoute.replace(/\s+/g, "_");

          return hasAccess(cleanedStr);

        });
      }
      acc.push(route);
    }
    return acc;
  }, []);

  useEffect(() => {
    const currentPath = location.pathname;

    const menuIndex = menuData.findIndex((item) =>
      item.subItems
        ? item.subItems.some((subItem) => subItem.path === currentPath)
        : item.path === currentPath
    );

    setActiveMenu(menuIndex);

    // Update last dashboard path if we're in a dashboard submenu
    if (menuIndex === 0) {
      // Dashboard index
      setLastDashboardPath(currentPath);
    }

    if (menuIndex !== -1 && menuData[menuIndex].subItems) {
      const subMenuIndex = menuData[menuIndex].subItems.findIndex(
        (item) => item.path === currentPath
      );
      setActiveSubMenu(subMenuIndex);
    }
  }, [location.pathname, menuData]);

  const handleMenuClick = (index) => {
    setActiveMenu(index);

    // If clicking on Dashboard (index 0), navigate to last known dashboard path
    // if (index === 0) {
    //   if (isDashboardPath) {
    //     const subMenuIndex = menuData[0].subItems.findIndex(
    //       (item) => item.path === lastDashboardPath
    //     );
    //     setActiveSubMenu(subMenuIndex !== -1 ? subMenuIndex : 0);
    //     navigate(lastDashboardPath); // Navigate to last known dashboard path
    //   } else {
    //     // If not on dashboard path, navigate directly to dashboard
    //     navigate("/dashboard");
    //   }
    // }

    // if (!menuData[index].subItems) {
    //   setCollapsed(true);
    // }
    if (index === 0) {
      // Always go to last known dashboard path when Dashboard menu is clicked
      navigate(lastDashboardPath);
    } else if (!menuData[index].subItems) {
      setCollapsed(true);
      navigate(menuData[index].path);
    }
  };

  const handleSubMenuClick = (menuIndex, subIndex) => {
    const path = menuData[menuIndex].subItems[subIndex].path;
    if (menuIndex === 0) {
      // If it's dashboard submenu
      setLastDashboardPath(path);
    }
    setActiveMenu(menuIndex);
    setActiveSubMenu(subIndex);
    navigate(path);
  };

  useEffect(() => {
    if (location.pathname !== "/reportingpage") {
      dispatch(setFilterText(""));
      dispatch(setSelectedAdList("campaign"));
    }
  }, [dispatch, location.pathname]);
  const [hoverItem, setHoverItem] = useState(false);

  return (
    <div className="main-container">
      <Sidebar
        className="sidebar"
        backgroundColor="#1b1c1e"
        rootStyles={{
          minWidth: collapsed ? "unset" : "220px",
          height: "100%",
          borderRight: "4px solid #cdac00",
          zIndex: 99,
          position: "fixed",
          top: 0,
          left: 0,
        }}
        collapsedWidth={collapsed ? "78px" : "220px"}
        collapsed={collapsed}
        transitionDuration={700}
        onMouseEnter={() => setCollapsed(false)}
        onMouseLeave={() => setCollapsed(true)}
      >
        <Menu
          rootStyles={{
            color: "#FF7B00",
            backgroundColor: "#1b1c1e",
            fontFamily: "Roboto",
            fontSize: "18px",
            fontStyle: "normal",
            fontWeight: "700",
            lineHeight: "normal",
            padding: "0 15px",
          }}
          menuItemStyles={{
            button: ({ active }) => ({
              color: active ? "#221F1D" : undefined,
              backgroundColor: active ? "#FF7B00" : undefined,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "6px",
              paddingRight: "27px",
              "&:hover": {
                backgroundColor: active ? "#FF7B00" : undefined,
                color: active ? "#FF7B00" : undefined,
              },
            }),
            subMenuContent: ({ level }) => ({
              backgroundColor: level === 0 ? "#1b1c1e" : "transparent",
            }),
            subMenu: {
              backgroundColor: "#1b1c1e",
              padding: "0 15px",
            },
          }}
        >
          <img
            src={trackocityLogo}
            className={`trackocity-logo ${collapsed ? "trackocity-logo-collapsed" : ""
              }`}
            alt="logo"
          />
          {menuData.map((menuItem, index) => (
            <React.Fragment key={index}>
              {menuItem?.subItems ? (
                <SubMenu
                  label={menuItem.label}
                  icon={
                    <img
                      src={
                        activeMenu === index || hoverItem === index
                          ? menuItem.iconDark
                          : menuItem.icon
                      }
                      className={
                        index === menuData.length - 1
                          ? "menu-icon-two"
                          : "menu-icon"
                      }
                      alt="logo"
                    />
                  }
                  className={`${collapsed === false ? "ps-menu-button-fit" : ""
                    } ${index === menuData.length - 1 &&
                      collapsed === false &&
                      menuItem.label === "Settings"
                      ? "last-item"
                      : index === menuData.length - 1 &&
                        collapsed === true &&
                        menuItem.label === "Settings"
                        ? "last-item-collapsed"
                        : ""
                    }`}
                  onClick={() => handleMenuClick(index)}
                  onMouseEnter={() => setHoverItem(index)}
                  onMouseLeave={() => setHoverItem(null)}
                  style={{
                    color: activeMenu === index ? "#221F1D" : undefined,
                    backgroundColor:
                      activeMenu === index ? "#FF7B00" : undefined,
                    borderRadius: "6px",
                  }}
                  open={index === 0 ? isDashboardPath : undefined}
                >
                  {menuItem.subItems.map((subItem, subIndex) => (
                    <MenuItem
                      key={subIndex}
                      component={<Link to={subItem.path} />}
                      active={
                        activeMenu === index && activeSubMenu === subIndex
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSubMenuClick(index, subIndex);
                      }}
                      style={{
                        backgroundColor:
                          activeMenu === index && activeSubMenu === subIndex
                            ? "#25262a"
                            : "#1b1c1e",
                        color:
                          activeMenu === index && activeSubMenu === subIndex
                            ? "#d0d505"
                            : "#e36f03",
                        fontSize: "15px",
                        height: "30px",
                        margin: "5px 0",
                        borderRadius: "4px",
                        paddingLeft: "76px",
                      }}
                    >
                      {subItem.label}
                    </MenuItem>
                  ))}
                </SubMenu>
              ) : (
                <MenuItem
                  component={<Link to={menuItem.path} />}
                  icon={
                    <img
                      src={
                        activeMenu === index || hoverItem === index
                          ? menuItem.iconDark
                          : menuItem.icon
                      }
                      className={
                        index === menuData.length - 1
                          ? "menu-icon-two"
                          : "menu-icon"
                      }
                      alt="logo"
                      style={{
                        zIndex: 999,
                      }}
                    />
                  }
                  onClick={() => handleMenuClick(index)}
                  active={activeMenu === index}
                  className={`${collapsed === false ? "ps-menu-button-fit" : ""
                    } ${index === menuData.length - 1 &&
                      collapsed === false &&
                      menuItem.label === "Settings"
                      ? "last-item"
                      : index === menuData.length - 1 &&
                        collapsed === true &&
                        menuItem.label === "Settings"
                        ? "last-item-collapsed"
                        : ""
                    }`}
                  onMouseEnter={() => setHoverItem(index)}
                  onMouseLeave={() => setHoverItem(null)}
                >
                  {menuItem.label}
                </MenuItem>
              )}
            </React.Fragment>
          ))}
        </Menu>
      </Sidebar>
      <div style={{ width: "78px" }}></div>
      <div className="data-container">
        <Outlet />
      </div>
    </div>
  );
};

export default SideBar;