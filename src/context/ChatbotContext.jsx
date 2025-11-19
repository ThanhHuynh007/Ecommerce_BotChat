import React, { createContext, useContext, useMemo, useState } from "react";

const ChatbotContext = createContext(null);

export const ChatbotProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentProductId, setCurrentProductId] = useState(null);

  const openChatbot = (productId) => {
    if (productId) {
      setCurrentProductId(productId);
    }
    setIsOpen(true);
  };

  const closeChatbot = () => {
    setIsOpen(false);
  };

  const toggleChatbot = () => {
    setIsOpen((prev) => !prev);
  };

  const value = useMemo(
    () => ({
      isOpen,
      openChatbot,
      closeChatbot,
      toggleChatbot,
      currentProductId,
      setCurrentProductId,
    }),
    [isOpen, currentProductId]
  );

  return (
    <ChatbotContext.Provider value={value}>{children}</ChatbotContext.Provider>
  );
};

export const useChatbot = () => {
  const context = useContext(ChatbotContext);
  if (!context) {
    throw new Error("useChatbot must be used within ChatbotProvider");
  }
  return context;
};
