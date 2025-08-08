import { useSelector } from "react-redux";
import PopUpTwo from "../../components/PopUpTwo/PopUpTwo";
import { smsLogo, whatsappLogo } from "../../assets";

function UserJourney({
  isOpen,
  closePopup,
  openPopup,
  setPopupOpentwo,
  setPopupOpen,
}) {
  const facebook = "/meta 2.png";
  const google = "/meta 2 (1).png";
  const social = "/social.png";
  const linkedin = "/linkedin 1.png";
  const data = useSelector((state) => state.userJourney);

  // if (isOpen === false) {
  //   setPopupOpentwo(true);
  //   setPopupOpen(false);
  // }

  const formatDate = (date) => {
    const currentDate = new Date(date);
    const formattedDate4 = `${currentDate
      .getDate()
      .toString()
      .padStart(2, "0")}-${(currentDate.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${currentDate.getFullYear()}`;
    return formattedDate4;
  };

  const time = (time) => {
    const actualTime = time.split(" ");
    const newtime = actualTime[1].split("").splice(0, 5).join("");
    return newtime;
  };

  return (
    <>
      <PopUpTwo isOpen={isOpen} onClose={closePopup}>
        <div
          className="sales-popup-container2"
          style={{
            minHeight: "70vh",
            padding: "1.25rem",
            width: "100%",
            minWidth: "53.313rem",
          }}
        >
          <div className="sales-body">
            <div className="sales-body-maintitle">
              <img
                src="/Group 3194.png"
                alt="User Journey Title"
                style={{ height: "0.875rem", width: "0.9375rem" }}
              />
              <p>
                <span className="journey-text">User Journey</span>
              </p>
            </div>
            <div className="sales-body-main">
              <p className="sales-body-title">Tracking Code</p>

              <div className="fix-body">
                <div className="codes">
                  {data &&
                    data?.userdata.length > 0 &&
                    data?.userdata.map((item, index) => (
                      <div key={index}>
                        {" "}
                        {/* Key should be set to the outer div */}
                        <div className="main-box">
                          <div className="box">
                            <div>
                              {item.adsource.toLowerCase() === "google" ? (
                                <img
                                  className="user-image"
                                  src={google}
                                  alt="Google"
                                />
                              ) : item.adsource.toLowerCase() === "facebook" ? (
                                <img
                                  className="user-image-meta"
                                  src={facebook}
                                  alt="Facebook"
                                />
                              ) : item.adsource.toLowerCase() === "whatsapp" ? (
                                <img
                                  className="user-image-meta"
                                  src={whatsappLogo}
                                  alt="Whatsapp"
                                />
                              ) : item.adsource.toLowerCase() === "sms" ? (
                                <img
                                  className="user-image-meta"
                                  src={smsLogo}
                                  alt="smsLogo"
                                />
                              ) : item.adsource.toLowerCase() === "linkedin" ? (
                                <img
                                  className="user-image-meta"
                                  src={linkedin}
                                  alt="Linkedin"
                                />
                              ) : item.adsource.toLowerCase() === "social" ? (
                                <img
                                  className="user-image-meta"
                                  src={social}
                                  alt="Social"
                                  style={{ height: "20px" }}
                                />
                              ) : item.adsource.toLowerCase() === "email" ? (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="25"
                                  viewBox="0 0 24 24"
                                  fill="white"
                                >
                                  <path
                                    d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
                                    fill="#DB4437"
                                  />
                                </svg>
                              ) : item.adsource.toLowerCase() === "organic" ? (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="25"
                                  viewBox="0 0 24 24"
                                  fill="white"
                                >
                                  <path
                                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"
                                    fill="#34A853"
                                  />
                                </svg>
                              ) : (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="25"
                                  viewBox="0 0 24 24"
                                  fill="white"
                                >
                                  <path
                                    d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                                    fill="#9E9E9E"
                                  />
                                </svg>
                              )}
                            </div>
                          </div>
                          <div className="box-part">
                            <div className="datene">
                              {formatDate(item.event_time)}
                              <p className="smallest-line"></p>
                              {time(item.event_time)}
                            </div>
                            <div className="source">{item.adsource}</div>
                            <div className="ad-name">{item.adname}</div>
                          </div>
                        </div>
                        {/* Conditionally render small-line */}
                        {index !== data.userdata.length - 1 && (
                          <>
                            <p className="small-line"></p>
                            <p className="small-line"></p>
                            <p className="small-line"></p>
                          </>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </PopUpTwo>
    </>
  );
}

export default UserJourney;
