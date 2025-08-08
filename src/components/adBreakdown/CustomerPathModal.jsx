import { useDispatch, useSelector } from "react-redux";
import "./AdBreakdownModal.css";
import backgroundImg from "../../assets/backgroundImages/background.png";
import { closeCustomerPath } from "../../redux/reducers/adbreakdownSlice";
import MarketingDashboardGraph from "../../pages/ReportingPage/MarketingDashboardGraph";

export default function CustomerPathModal({ custJrData,isCustomerPathOpen }) {
  const dispatch = useDispatch();

  return (
    <div className="AdBreakdownModal modal-overlay">
      <div className="AdBreakdownModal modal">
        <button
          className="close-button-1"
          style={{
            position: "absolute",
            right: "150px",
            top: "20px",
          }}
          onClick={() => dispatch(closeCustomerPath())}
        >
          &times;
        </button>
        <div style={styles.container}>
          <MarketingDashboardGraph custJrData={custJrData} isCustomerPathOpen={isCustomerPathOpen}/>
        </div>
      </div>
    </div>
  );
}

const styles = {
  err_container: {
    display: "flex",
    background: `url(${backgroundImg})`,
    color: "#ffffff",
    fontFamily: "Montserrat, sans-serif",
    width: "calc(100% - 95px)",
    height: "100%",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.3)",
  },

  container: {
    display: "flex",
    background: `url(${backgroundImg})`,
    color: "#ffffff",
    fontFamily: "Montserrat, sans-serif",
    width: "calc(100% - 95px)",
    height: "100%",
    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.3)",
  },

  mainContent: {
    display: "flex",
    flexDirection: "column",
    width: "calc(100% - 478px)",
    padding: "0 30px",
  },
  header: {
    padding: "20px 25px 10px 25px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },
  breadcrumb: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#FCFC2226",
    padding: "8px 12px",
    borderRadius: "4px",
    color: "#FCFC22",
    width: "60%",
    fontSize: "14px",
    fontWeight: "bold",
    maxWidth: "600px",
  },
  breadcrumbIcon: {
    color: "#ffcc00",
    marginRight: "8px",
    fontSize: "20px",
    minWidth: "20px",
  },
};
