import { useState } from "react";
import { botIcon } from "../../assets";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { deleteMsgs, setIsWritting } from "../../redux/reducers/chatBotSlice";
import { useDispatch } from "react-redux";
// import { FaCheckCircle } from "react-icons/fa";
import { MdFolderDelete } from "react-icons/md";
import { FiMinimize, FiMaximize } from "react-icons/fi";

function ChatHeader({ setIsMaximized, isMaximized }) {
  const [isOptionOpen, setOptionOpen] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
      className="chat-header-2"
    >
      <div className="chat-header">
        <div className="header-icon">
          <img alt="" src={botIcon} />
        </div>
        <h1 className="header-title">ARU AI Assistant</h1>
      </div>
      <div>
        <button
          className="bot-options-btn"
          onClick={() => setIsMaximized((prev) => !prev)}
        >
          {isMaximized ? <FiMaximize size={24} /> : <FiMinimize size={24} />}

        </button>
        <button
          id="bot-options-tooltip"
          className="bot-options-btn"
          onClick={() => setOptionOpen((prev) => !prev)}
        >
          <HiOutlineDotsVertical size={24} />
          {isOptionOpen && <BotOptionsUi />}
        </button>
      </div>
    </div>
  );
}

export default ChatHeader;

const BotOptionsUi = () => {
  const dispatch = useDispatch();

  const handleClick = (action) => {
    if (action === "delete_all_messages") {
      dispatch(deleteMsgs());
      dispatch(setIsWritting(false));
      localStorage.removeItem('chatThreadId')
    }
    if (action === "enable_send_btn") {
      dispatch(setIsWritting(false));
    }
  };
  return (
    <div className="bot-options-dropdown">
      <ul>
        <li>
          <button
            onClick={() => handleClick("delete_all_messages")}
            className="bot-options-btn flex-center"
          >
            <MdFolderDelete size={18} />
            Clear All
          </button>
        </li>
        {/* <li >
                <button onClick={() => handleClick('enable_send_btn')} className="bot-options-btn flex-center">
                    <FaCheckCircle /> Enable Send Button
                </button>
            </li> */}
      </ul>
    </div>
  );
};
