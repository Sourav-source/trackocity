import { useEffect } from "react";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { IoClose } from "react-icons/io5";
import ReactDOM from 'react-dom';
import ChatBot from "./Bot";
import { useLocation } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { useDispatch, useSelector } from "react-redux";
import { toggleBot } from "../../redux/reducers/chatBotSlice";
import { slackErrorNotification } from "../../services/api/resourceApis";
import { chatLogo } from "../../assets";


const BtnContainerStyles = {
    position: "fixed",
    bottom: "2.5rem",
    right: "3.5rem",
    zIndex: "9999"
}

const BtnStyles = {
    padding: "0.4rem",
    borderRadius: "50%",
    cursor: 'pointer',
    color: "#FF7B00",
    // background: "#FF7B00",
    border: "1px solid #FF7B00"
}

const ChatModal = () => {
    return <div className="chat-modal-container ">
        <ErrorBoundary
            fallbackRender={({ error, resetErrorBoundary }) => (
                <ChatBotErrorBoundary error={error} resetErrorBoundary={resetErrorBoundary} />
            )}
        >
            <ChatBot />
        </ErrorBoundary>
    </div>
}

const OpenChatBtn = () => {

    const location = useLocation();
    const dispatch = useDispatch()
    const { isBotOpen } = useSelector((state) => state.chatBot);

    // chatLogo const [isChatOpen, setChatOpen] = useState(false)

    const handleChatToggle = () => {
        dispatch(toggleBot())
    }

    // Only show the button on the / reportingpage route
    if (location.pathname !== "/reportingpage") {
        return null;
    }

    return <div style={BtnContainerStyles}>
        <Tooltip
            anchorSelect="#ai-chat-btn"
            content={isBotOpen ? "Close Chat" : "Need ARU AI For Help?"}
            place={isBotOpen ? "right" : "top-left"}
            className="tooltip"
            style={{
                background: '#424448',
                top: '-10px'
            }}
        />

        <button onClick={handleChatToggle} style={BtnStyles} id='ai-chat-btn'>
            {isBotOpen ? <IoClose size={30} /> :
                // <IoChatbubblesOutline size={30} />
                <img src={chatLogo} alt="Chat Icon" style={{ width: '32px', height: '30px' }} />
            }
        </button>
        {isBotOpen && ReactDOM.createPortal(<ChatModal />, document.getElementById('portal'))}
    </div>
}

export default OpenChatBtn



const ChatBotErrorBoundary = ({ error }) => {
    useEffect(() => {
        console.log('errorr is ', error)
        if (error) {
            const workSpaceId = localStorage.getItem('t_workSpaceId')
            const errorDetails = {
                time: new Date(),
                type: `${window?.location?.href}, workspace:-${workSpaceId} , :- Chatbot Component Error`,
                message: error?.message,
                endpoint: '',
                stack: error?.stack,
            };

            slackErrorNotification(errorDetails);
        }
    }, [error]);

    return (
        <div style={{
            width: '400px',
            background: "#1b1c1e",
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            color: '#ffffff',
            fontFamily: 'Arial, sans-serif',
            textAlign: 'center',
            border: '1px solid #2c2d2f'
        }}>
            <h1 style={{
                fontSize: '20px',
                fontWeight: '600',
                marginBottom: '10px',
                color: '#ff7b00'
            }}>
                Sorry for the inconvenience, there was an error with the bot 😕
            </h1>
            <p style={{
                fontSize: '14px',
                marginBottom: '10px',
                color: '#a0a0a0'
            }}>
                We are working on fixing the issues.
            </p>
            <p style={{
                fontSize: '14px',
                marginBottom: '0',
                color: '#a0a0a0'
            }}>
                Please try refreshing the page.
            </p>
        </div>
    );
};