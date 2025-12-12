import React, { useState } from "react";
import ChatWindow from "./ChatWindow";
import "./ChatBot.css";

export default function ChatToggleButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {isOpen && <ChatWindow onClose={() => setIsOpen(false)} />}
      <div className="chat-toggle-button" onClick={() => setIsOpen(!isOpen)}>
        💬
      </div>
    </>
  );
}
