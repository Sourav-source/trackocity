import { useState } from 'react';
import { IoIosSend } from "react-icons/io";
import { useSelector } from 'react-redux';
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";


function ChatInput({ onSendMessage }) {
    const [message, setMessage] = useState('');
    const { isWritting } = useSelector((state) => state.chatBot);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (message) {
            onSendMessage(message.trim());
            setMessage('');
        }

    };


    return (
        <form onSubmit={handleSubmit} className="chat-form">
            {
                (isWritting) &&
                <Tooltip
                    anchorSelect="#send-msg-btn"
                    content={"Processing previous request..."}
                    place={"top-left"}
                    className="tooltip"
                    style={{
                        background: '#424448',
                        top: '-10px'
                    }}
                />
            }
            <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                className="chat-input"
            />
            <button id='send-msg-btn' disabled={isWritting} type="submit" className="send-button">
                <IoIosSend size={24} />
            </button>
        </form>
    );
}


export default ChatInput