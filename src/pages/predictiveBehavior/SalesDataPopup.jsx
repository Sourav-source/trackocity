import React, { useRef, useEffect, useState } from "react";
import { getSalesVelocitySalesData } from "../../services/api/predictiveBehaviorApis";
import { fetchTrackId } from "../../services/api/userJourneyApis";
import { setUserdata } from "../../redux/reducers/userJourneySlice";
import { useDispatch, useSelector } from "react-redux";
import UserJourney from "../ReportingPage/UserJourney";
import { OrderDetailsLoader } from "../../components";

const SalesDataPopup = ({ selectedRowData, setZIndex }) => {
  const [isSecondModalOpen, setIsSecondModalOpen] = useState(false);
  const data = useSelector((state) => state.userJourney);

  const openSecondModal = () => setIsSecondModalOpen(true);
  const closeSecondModal = () => {
    setZIndex(1);
    setIsSecondModalOpen(false);
  };

  const [apiResponseData, setApiResponseData] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    getSalesVelocitySalesData(selectedRowData).then((res) => {
      setApiResponseData(res?.data);
    });
  }, []);

  const ulRefs = {
    names: useRef(null),
    emails: useRef(null),
    amounts: useRef(null),
    dates: useRef(null),
    tracking: useRef(null),
  };

  useEffect(() => {
    const handleScroll = (e) => {
      const { scrollTop } = e.target;
      Object.values(ulRefs).forEach((ref) => {
        if (ref.current && e.target !== ref.current) {
          ref.current.scrollTop = scrollTop;
        }
      });
    };

    const ulElements = Object.values(ulRefs)
      .map((ref) => ref.current)
      .filter(Boolean);
    ulElements.forEach((ul) => ul.addEventListener("scroll", handleScroll));

    return () => {
      ulElements.forEach((ul) =>
        ul.removeEventListener("scroll", handleScroll)
      );
    };
  }, [apiResponseData]);

  const truncateName = (name) => {
    return name.length > 15 ? name.substring(0, 10) + "..." : name;
  };

  const handleTrackClick = (trackId) => {
    // Implement your track logic here
    fetchTrackId(trackId)
      .then((data) => {
        //     setUserJourney(data.data);
        console.log("Data fetched:", data.data);
        dispatch(setUserdata(data.data));
        //     dispatch(setSample(""));
        // setPopupOpentwo(true);
        setZIndex(0);
        openSecondModal();
      })
      .catch((error) => {
        console.error("Error fetching track ID:", error);
      });
  };

  return (
    <div
      className="sales-popup-container"
      style={{
        padding: "28px 22px 12px 22px",
        minHeight: "34vh",
        maxHeight: "10vh",
      }}
    >
      <div className="sales-popup-flex-boxes" style={{ flexGrow: 1 }}>
        <div className="title">Name</div>
        {apiResponseData && apiResponseData?.length > 0 ? (
          <ul ref={ulRefs.names}>
            {apiResponseData?.map((item, index) => (
              <li key={index}>
                {truncateName(item.complete_name.trim() || "---")}
              </li>
            ))}
          </ul>
        ) : (
          <OrderDetailsLoader />
        )}
      </div>

      <div className="sales-popup-flex-boxes">
        <div className="title">Email/Phone</div>
        {apiResponseData && apiResponseData?.length > 0 ? (
        <ul ref={ulRefs.emails}>
          {apiResponseData?.map((item, index) => (
            <li key={index}>{item.email || item.phone || "---"}</li>
          ))}
        </ul>
         ) : (
          <OrderDetailsLoader />
        )}
      </div>

      <div className="sales-popup-flex-boxes">
        <div className="title">Amount</div>
        {apiResponseData && apiResponseData?.length > 0 ? (
        <ul ref={ulRefs.amounts}>
          {apiResponseData?.map((item, index) => (
            <li key={index}>{item.total || "---"}</li>
          ))}
        </ul>
          ) : (
            <OrderDetailsLoader />
          )}
      </div>

      <div className="sales-popup-flex-boxes">
        <div className="title">Tracking ID</div>
        {apiResponseData && apiResponseData?.length > 0 ? (
        <ul ref={ulRefs.tracking}>
          {apiResponseData?.map((item, index) => (
            <li
              key={index}
              className="cursor"
              onClick={() => handleTrackClick(item.trackid)}
            >
              {item.trackid || "---"}
            </li>
          ))}
        </ul>
        ) : (
          <OrderDetailsLoader />
        )}
      </div>
      {/* <Modal isOpen={isSecondModalOpen} onClose={closeSecondModal}>
        <div className="modal-body">
          <h1>Second Modal</h1>
        </div>
      </Modal> */}
      {data?.userdata?.length > 0 && (
        <UserJourney isOpen={isSecondModalOpen} closePopup={closeSecondModal} />
      )}
    </div>
  );
};

export default SalesDataPopup;
