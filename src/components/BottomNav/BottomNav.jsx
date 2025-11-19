import {
  AppstoreOutlined,
  HomeOutlined,
  MessageOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from "@ant-design/icons";
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useChatbot } from "../../context/ChatbotContext";
import { useSelector } from "react-redux";

const BOTTOM_NAV_ITEMS = [
  { label: "Home", icon: <HomeOutlined />, path: "/" },
  { label: "Danh mục", icon: <AppstoreOutlined />, path: "/products" },
  { label: "Chat", icon: <MessageOutlined />, action: "chat" },
  { label: "Giỏ hàng", icon: <ShoppingCartOutlined />, path: "/order" },
  { label: "Tài khoản", icon: <UserOutlined />, path: "/profile-user" },
];

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toggleChatbot } = useChatbot();
  const order = useSelector((state) => state.order);

  const cartCount = order?.orderItems?.reduce(
    (total, item) => total + item.amount,
    0
  );

  const handleAction = (item) => {
    if (item.action === "chat") {
      toggleChatbot();
      return;
    }
    if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-100 bg-white py-2 text-xs text-slate-600 shadow-tiki-soft md:hidden">
      {BOTTOM_NAV_ITEMS.map((item) => {
        const isActive = item.path && location.pathname === item.path;
        return (
          <button
            key={item.label}
            className={`flex flex-col items-center gap-1 ${
              isActive ? "text-tikiBlue" : ""
            }`}
            onClick={() => handleAction(item)}
          >
            <span className="relative text-lg">
              {item.icon}
              {item.label === "Giỏ hàng" && !!cartCount && (
                <span className="absolute -right-2 -top-1 min-w-[18px] rounded-full bg-tikiOrange px-1 text-center text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </span>
            {item.label}
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
