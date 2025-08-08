import { useState } from "react";
import ChatContainer from "./ChatContainer";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import "./BotStyles.css";

import { useSelector } from "react-redux";
import useAiBot from "../../hooks/useAiBot";



const ChatBot = () => {

  const [isMaximized, setIsMaximized] = useState(false);


  const { messages } = useSelector((state) => state.chatBot);
  const { handleSendMessage } = useAiBot()

  return (
    <div className="app-container">
      <div
        className={`chat-window ${isMaximized && " wide-chat-window"}`}
      >
        <ChatHeader
          setIsMaximized={setIsMaximized}
          isMaximized={isMaximized}
        />
        <ChatContainer
          onSendMessage={handleSendMessage}
          messages={messages}

        />
        <ChatInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

export default ChatBot;
