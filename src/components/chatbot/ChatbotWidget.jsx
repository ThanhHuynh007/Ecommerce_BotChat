import {
  CloseOutlined,
  MessageOutlined,
  SendOutlined,
} from "@ant-design/icons";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useChatbot } from "../../context/ChatbotContext";
import { sendMessageToBot } from "../../services/ChatBotService";

const INITIAL_MESSAGES = [
  {
    id: "welcome",
    role: "bot",
    content:
      "Xin chào! Mình là trợ lý AI của Tiki. Bạn cần tìm sản phẩm hay hỗ trợ gì không?",
  },
];

const ChatbotWidget = () => {
  const { isOpen, toggleChatbot, closeChatbot, currentProductId } =
    useChatbot();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sessionId] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `session-${Date.now()}`
  );

  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setInputValue("");
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    const newMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, newMessage]);
    setInputValue("");
    setIsSending(true);

    try {
      const payload = {
        sessionId,
        message: trimmed,
        currentProductId,
      };
      const response = await sendMessageToBot(payload);
      const botMessage = {
        id: `bot-${Date.now()}`,
        role: "bot",
        content:
          response?.reply ||
          response?.message ||
          "Mình đang gặp chút sự cố, bạn thử lại giúp mình nhé!",
        suggestedProducts: response?.suggestedProducts || [],
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chatbot error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-error-${Date.now()}`,
          role: "bot",
          content: "Hiện tại hệ thống bận, bạn vui lòng thử lại sau nhé!",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const renderSuggestedProducts = useMemo(() => {
    const latestWithSuggestions = [...messages]
      .reverse()
      .find((msg) => msg.suggestedProducts?.length);

    if (!latestWithSuggestions) return null;

    return (
      <div className="mt-3 rounded-2xl bg-slate-50 p-3">
        <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
          Gợi ý sản phẩm
        </p>
        <div className="flex gap-2 overflow-x-auto">
          {latestWithSuggestions.suggestedProducts.map((product) => (
            <div
              key={product.id || product._id}
              className="w-32 shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-left text-xs"
            >
              <img
                src={product.image}
                alt={product.name}
                className="h-20 w-full rounded-lg object-cover"
              />
              <p className="mt-1 line-clamp-2 font-medium text-slate-700">
                {product.name}
              </p>
              <p className="text-tikiOrange">
                {new Intl.NumberFormat("vi-VN", {
                  style: "currency",
                  currency: "VND",
                  maximumFractionDigits: 0,
                }).format(product.price || 0)}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }, [messages]);

  return (
    <>
      {!isOpen && (
        <button
          className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-tikiBlue text-white shadow-tiki md:bottom-6"
          onClick={toggleChatbot}
        >
          <MessageOutlined className="text-2xl" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-24 right-4 z-40 w-[90vw] max-w-sm rounded-3xl border border-slate-100 bg-white shadow-2xl md:bottom-8">
          <div className="flex items-center justify-between rounded-t-3xl bg-tikiBlue px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Trợ lý AI Tiki</p>
              {currentProductId && (
                <p className="text-xs text-white/80">
                  Tư vấn sản phẩm #{currentProductId.slice(-6)}
                </p>
              )}
            </div>
            <button
              className="rounded-full bg-white/20 p-1 text-white"
              onClick={closeChatbot}
            >
              <CloseOutlined />
            </button>
          </div>

          <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto px-4 py-4 text-sm text-slate-700">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                    message.role === "user"
                      ? "rounded-br-none bg-tikiBlue text-white"
                      : "rounded-bl-none border border-slate-100 bg-slate-50"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {renderSuggestedProducts}
            {isSending && (
              <div className="flex animate-pulse justify-start text-xs text-slate-400">
                Trợ lý đang nhập...
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-3">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Viết tin nhắn..."
              className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm outline-none focus:border-tikiBlue"
            />
            <button
              onClick={handleSendMessage}
              disabled={isSending}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-tikiBlue text-white disabled:bg-slate-300"
            >
              <SendOutlined />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;
