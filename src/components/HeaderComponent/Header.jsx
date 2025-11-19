import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AppstoreOutlined,
  CaretDownOutlined,
  GiftOutlined,
  MessageOutlined,
  OrderedListOutlined,
  SearchOutlined,
  ShoppingCartOutlined,
  ThunderboltOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import * as UserService from "../../services/UserService";
import { resetUser } from "../../redux/slices/userSlide";
import { searchProduct } from "../../redux/slices/productSlide";
import * as ProductService from "../../services/ProductService";
import { useDebounce } from "../../hooks/useDebounce";
import logoXcenter from "../../assets/images/companyLogo.png";
import { useChatbot } from "../../context/ChatbotContext";

const PRIMARY_LINKS = [
  { label: "Danh mục", icon: <AppstoreOutlined />, path: "/products" },
  { label: "Flash sale", icon: <ThunderboltOutlined />, path: "/products?tag=flash-sale" },
  { label: "Hàng mới", icon: <GiftOutlined />, path: "/products?tag=new" },
  { label: "Mã giảm giá", icon: <OrderedListOutlined />, path: "/products?tag=voucher" },
  { label: "Top tìm kiếm", icon: <SearchOutlined />, path: "/products?tag=top-search" },
];

const QUICK_KEYWORDS = [
  "iPhone 15 Pro",
  "Săn deal 12.12",
  "Tai nghe Bluetooth",
  "Sữa rửa mặt",
  "Đồ gia dụng",
];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const order = useSelector((state) => state.order);
  const { toggleChatbot } = useChatbot();

  const [searchValue, setSearchValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSuggestionOpen, setSuggestionOpen] = useState(false);
  const [isFetchingSuggestions, setFetchingSuggestion] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [hotKeywords, setHotKeywords] = useState(QUICK_KEYWORDS);

  const debouncedSearch = useDebounce(searchValue, 400);
  const suggestionRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionRef.current &&
        !suggestionRef.current.contains(event.target)
      ) {
        setSuggestionOpen(false);
      }

      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setShowAccountMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!debouncedSearch) {
      setSuggestions([]);
      setSuggestionOpen(false);
      return;
    }

    let ignore = false;
    setFetchingSuggestion(true);
    ProductService.getAllProduct(debouncedSearch, 8)
      .then((res) => {
        if (!ignore) {
          setSuggestions(res?.data || []);
          setSuggestionOpen(true);
          if (res?.data?.length) {
            setHotKeywords((prev) => {
              const names = res.data
                .slice(0, 4)
                .map((item) => item?.name)
                .filter(Boolean);
              return names.length ? names : prev;
            });
          }
        }
      })
      .catch(() => {
        if (!ignore) {
          setSuggestions([]);
        }
      })
      .finally(() => {
        if (!ignore) {
          setFetchingSuggestion(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch]);

  const handleNavigateHome = () => {
    navigate("/");
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  const handleLogout = async () => {
    try {
      await UserService.logoutUser();
      dispatch(resetUser());
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleSubmitSearch = (keyword) => {
    const normalized = keyword || searchValue;
    if (!normalized.trim()) return;
    dispatch(searchProduct(normalized));
    navigate(`/products?search=${encodeURIComponent(normalized.trim())}`);
    setSuggestionOpen(false);
  };

  const renderSuggestionList = useMemo(() => {
    if (!searchValue?.trim()) {
      return (
        <p className="px-4 py-6 text-sm text-slate-500">
          Nhập từ khóa để tìm kiếm sản phẩm bạn muốn.
        </p>
      );
    }

    if (isFetchingSuggestions) {
      return (
        <p className="px-4 py-6 text-sm text-slate-500">Đang tìm kiếm...</p>
      );
    }

    if (!suggestions?.length) {
      return (
        <p className="px-4 py-6 text-sm text-slate-500">
          Không tìm thấy sản phẩm phù hợp.
        </p>
      );
    }

    return (
      <ul className="max-h-80 overflow-y-auto">
        {suggestions.map((item) => (
          <li
            key={item._id}
            className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-slate-50"
            onClick={() => {
              setSuggestionOpen(false);
              navigate(`/product-details/${item._id}`);
            }}
          >
            <img
              src={item.image}
              alt={item.name}
              className="h-12 w-12 rounded-md object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {item.name}
              </p>
              <p className="text-xs text-slate-500">
                {item.type || "Sản phẩm"}
              </p>
            </div>
            <span className="text-sm font-semibold text-tikiOrange">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(item.price || 0)}
            </span>
          </li>
        ))}
      </ul>
    );
  }, [suggestions, searchValue, isFetchingSuggestions, navigate]);

  const cartCount = order?.orderItems?.reduce(
    (total, item) => total + item.amount,
    0
  );

  const handleAccountNavigate = (path) => {
    setShowAccountMenu(false);
    if (path === "logout") {
      handleLogout();
      return;
    }
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow">
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex flex-col gap-3">
        {/* -- Top Row ------------------------------------------------------- */}
        <div className="flex items-center gap-4">
          <button
            className="flex items-center gap-2"
            aria-label="Tiki home"
            onClick={handleNavigateHome}
          >
            <img src={logoXcenter} alt="Tiki" className="h-10 w-auto" />
          </button>

          <div className="relative flex-1" ref={suggestionRef}>
            <div className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 focus-within:ring-2 focus-within:ring-tikiBlue">
              <SearchOutlined className="text-slate-400" />
              <input
                value={searchValue}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setSuggestionOpen(Boolean(e.target.value));
                  dispatch(searchProduct(e.target.value));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSubmitSearch();
                  }
                }}
                placeholder="Bạn tìm gì hôm nay?"
                className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
              <button
                className="hidden rounded-full bg-tikiBlue px-4 py-1 text-xs font-semibold text-white sm:block"
                onClick={() => handleSubmitSearch()}
              >
                Tìm kiếm
              </button>
            </div>
            {isSuggestionOpen && (
              <div className="absolute left-0 right-0 mt-1 rounded-lg border border-slate-100 bg-white p-2 shadow">
                {renderSuggestionList}
              </div>
            )}
          </div>

          <div className="hidden items-center gap-6 md:flex">
            <div className="relative" ref={accountRef}>
              <button
                onClick={() =>
                  user?.access_token
                    ? setShowAccountMenu((prev) => !prev)
                    : handleNavigate("/sign-in")
                }
                className="flex items-center gap-2 rounded-full border border-transparent px-3 py-2 text-left text-sm text-slate-700 transition hover:border-tikiBlue hover:text-tikiBlue"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt="avatar"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-500">
                    {(user?.name || user?.email || "G")[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400">
                    {user?.access_token ? "Xin chào" : "Tài khoản"}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {user?.name || user?.email || "Đăng nhập / Đăng ký"}
                  </span>
                </div>
                {user?.access_token && (
                  <CaretDownOutlined className="text-xs text-slate-400" />
                )}
              </button>
              {showAccountMenu && user?.access_token && (
                <div className="absolute right-0 mt-3 w-60 rounded-2xl border border-slate-100 bg-white p-3 text-sm text-slate-700 shadow-xl">
                  <button
                    className="w-full rounded-xl px-3 py-2 text-left hover:bg-slate-50"
                    onClick={() => handleAccountNavigate("/profile-user")}
                  >
                    Hồ sơ của tôi
                  </button>
                  <button
                    className="w-full rounded-xl px-3 py-2 text-left hover:bg-slate-50"
                    onClick={() => handleAccountNavigate("/my-order")}
                  >
                    Đơn hàng của tôi
                  </button>
                  {user?.isAdmin && (
                    <button
                      className="w-full rounded-xl px-3 py-2 text-left hover:bg-slate-50"
                      onClick={() => handleAccountNavigate("/system/admin")}
                    >
                      Quản lý Admin
                    </button>
                  )}
                  <button
                    className="w-full rounded-xl px-3 py-2 text-left text-red-500 hover:bg-slate-50"
                    onClick={() => handleAccountNavigate("logout")}
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => handleNavigate("/my-order")}
              className="flex items-center gap-2 text-sm text-slate-700 transition hover:text-tikiBlue"
            >
              <OrderedListOutlined className="text-lg" />
              <span className="font-semibold">Đơn hàng</span>
            </button>

            <button
              onClick={() => navigate("/order")}
              className="relative flex items-center gap-2 text-sm font-semibold text-slate-800 transition hover:text-tikiBlue"
            >
              <ShoppingCartOutlined className="text-lg" />
              <span>Giỏ hàng</span>
              {!!cartCount && (
                <span className="absolute -top-1 -right-1 rounded-full bg-red-500 px-1.5 text-xs text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={toggleChatbot}
              className="flex items-center gap-2 text-sm font-semibold text-slate-800 transition hover:text-tikiBlue"
            >
              <MessageOutlined className="text-lg" />
              Chat
            </button>
          </div>
        </div>

        {/* -- Navigation ---------------------------------------------------- */}
        <div className="flex items-center justify-between">
          <nav className="hidden gap-4 text-sm font-semibold text-slate-700 lg:flex">
            {PRIMARY_LINKS.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavigate(item.path)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 transition ${
                  location.pathname === item.path
                    ? "bg-tikiBlue/10 text-tikiBlue"
                    : "hover:bg-slate-100"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="flex flex-wrap gap-2 text-xs text-slate-500">
            {hotKeywords.map((keyword) => (
              <button
                key={keyword}
                className="rounded-full border border-transparent bg-slate-100 px-3 py-1 transition hover:border-tikiBlue hover:bg-white hover:text-tikiBlue"
                onClick={() => handleSubmitSearch(keyword)}
              >
                {keyword}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
