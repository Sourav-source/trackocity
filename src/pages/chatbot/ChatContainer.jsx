import React, { useEffect, useRef } from "react";
import { ChatMessage } from "./ChatMessage";
import { useSelector } from "react-redux";

function ChatContainer({ messages, onSendMessage }) {
  const scrollContainerRef = useRef(null);
  const { suggestions, isFetching } = useSelector((state) => state.chatBot);

  useEffect(() => {
    // Scroll to the bottom of the container whenever the list updates
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      className="chat-container"
      ref={scrollContainerRef}
    // style={{ height: isMaximized && "82vh" }}
    >
      {messages?.map((message) => {
        // console.log('message : ', message)
        return (
          <div key={message?.id}>
            <ChatMessage
              key={message?.id}
              message={message?.text}
              isBot={message?.isBot}
              animate={message?.animate}
              id={message?.id}
              chartData={message?.chartData}
            />
          </div>
        );
      })}
      <div className="message-suggestions">
        {suggestions &&
          suggestions?.map((suggestion) => {
            return (
              <p
                onClick={() => onSendMessage(suggestion)}
                className="message-suggestion"
                key={suggestion}
              >
                {suggestion}
              </p>
            );
          })}
      </div>

      {(isFetching) && <ChatMessage message="" isBot={true} isTyping={true} />}
    </div>
  );
}

export default ChatContainer;
