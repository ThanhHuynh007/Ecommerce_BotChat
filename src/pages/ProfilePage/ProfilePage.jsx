import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMutationHooks } from "../../hooks/useMutationHook";
import Loading from "../../components/LoadingComponent/Loading";
import * as message from "../../components/Message/Message";
import * as UserService from "../../services/UserService";
import * as OrderService from "../../services/OrderService";
import { updateUser, resetUser } from "../../redux/slices/userSlide";
import { getBase64, convertPrice } from "../../utils";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import * as AddressService from "../../services/AddressService";
import AddressManager from "./components/AddressManager";

const TABS = [
  { key: "info", label: "Thông tin tài khoản" },
  { key: "orders", label: "Đơn hàng của tôi" },
  { key: "addresses", label: "Địa chỉ" },
];

const ProfilePage = () => {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("info");
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    avatar: "",
  });

  useEffect(() => {
    if (!user?.access_token) {
      navigate("/sign-in");
    } else {
      setFormState({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        address: user?.address || "",
        city: user?.city || "",
        avatar: user?.avatar || "",
      });
    }
  }, [user, navigate]);

  const mutation = useMutationHooks((data) => {
    const { id, access_token, ...rests } = data;
    return UserService.updateUser(id, rests, access_token);
  });

  const { isPending, isSuccess, isError } = mutation;

  useEffect(() => {
    if (isSuccess) {
      message.success("Cập nhật thành công");
      handleGetDetailsUser(user?.id, user?.access_token);
    } else if (isError) {
      message.error("Có lỗi xảy ra, vui lòng thử lại");
    }
  }, [isSuccess, isError]);

  const handleGetDetailsUser = async (id, token) => {
    if (!id || !token) return;
    const res = await UserService.getDetailsUser(id, token);
    dispatch(updateUser({ ...res?.data, access_token: token }));
  };

  const handleChangeField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const base64 = await getBase64(file);
      setFormState((prev) => ({ ...prev, avatar: base64 }));
    }
  };

  const handleUpdate = () => {
    mutation.mutate({ id: user?.id, access_token: user?.access_token, ...formState });
  };

  const ordersQuery = useQuery({
    queryKey: ["my-orders", user?.id],
    queryFn: async () => {
      const res = await OrderService.getOrderByUserId(user?.id, user?.access_token);
      return res.data;
    },
    enabled: activeTab === "orders" && !!user?.id && !!user?.access_token,
  });

  const orders = ordersQuery.data || [];

  const addressQuery = useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: async () => {
      const res = await AddressService.getAddresses(
        user?.id,
        user?.access_token
      );
      return res;
    },
    enabled: activeTab === "addresses" && !!user?.id && !!user?.access_token,
  });

  const handleLogout = async () => {
    await UserService.logoutUser();
    dispatch(resetUser());
    navigate("/");
  };

  const renderOrders = () => {
    if (ordersQuery.isPending) {
      return <p className="text-sm text-slate-500">Đang tải đơn hàng...</p>;
    }

    if (!orders.length) {
      return (
        <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          Bạn chưa có đơn hàng nào.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="rounded-2xl border border-slate-100 p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Đơn #{order._id.slice(-6)}
                </p>
                <p className="text-xs text-slate-400">
                  {new Date(order.createdAt).toLocaleString("vi-VN")}
                </p>
              </div>
              <div className="text-right text-xs font-semibold uppercase text-tikiBlue">
                {order.isDelivered ? "ĐÃ GIAO" : "ĐANG XỬ LÝ"}
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {order.orderItems.slice(0, 2).map((item) => (
                <div key={item._id} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  <p className="flex-1 text-sm text-slate-600 line-clamp-1">
                    {item.name}
                  </p>
                  <span className="text-sm font-semibold text-slate-800">
                    {convertPrice(item.price)}
                  </span>
                </div>
              ))}
              {order.orderItems.length > 2 && (
                <p className="text-xs text-slate-400">
                  +{order.orderItems.length - 2} sản phẩm khác
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Tổng tiền: <span className="text-base font-semibold text-tikiOrange">{convertPrice(order.totalPrice)}</span>
              </p>
              <div className="flex gap-2">
                <button
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600"
                  onClick={() => navigate(`/details-order/${order._id}`, { state: { token: user?.access_token } })}
                >
                  Xem chi tiết
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderAddresses = () => {
    const payload = addressQuery.data;
    const addresses =
      payload?.data?.addresses ||
      payload?.addresses ||
      payload?.data ||
      [];
    return (
      <AddressManager
        addresses={addresses}
        isLoading={addressQuery.isPending}
        refetchAddresses={addressQuery.refetch}
      />
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <img
            src={formState.avatar || "https://ui-avatars.com/api/?name=Tiki"}
            alt="avatar"
            className="h-20 w-20 rounded-full object-cover"
          />
          <div className="text-center">
            <p className="text-base font-semibold text-slate-800">
              {user?.name || "Khách hàng"}
            </p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>
        <nav className="mt-6 space-y-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`w-full rounded-full px-4 py-2 text-left text-sm font-semibold ${
                activeTab === tab.key
                  ? "bg-tikiBlue/10 text-tikiBlue"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
          <button
            className="w-full rounded-full px-4 py-2 text-left text-sm font-semibold text-red-500 hover:bg-red-50"
            onClick={handleLogout}
          >
            Đăng xuất
          </button>
        </nav>
      </aside>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        {activeTab === "info" && (
          <Loading isPending={isPending}>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-800">
                Thông tin tài khoản
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { label: "Họ tên", field: "name", type: "text" },
                  { label: "Email", field: "email", type: "email" },
                  { label: "Số điện thoại", field: "phone", type: "text" },
                  { label: "Thành phố", field: "city", type: "text" },
                ].map((item) => (
                  <label key={item.field} className="text-sm font-medium text-slate-700">
                    {item.label}
                    <input
                      type={item.type}
                      value={formState[item.field]}
                      onChange={(e) => handleChangeField(item.field, e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                    />
                  </label>
                ))}
              </div>
              <label className="text-sm font-medium text-slate-700">
                Địa chỉ chi tiết
                <textarea
                  value={formState.address}
                  onChange={(e) => handleChangeField("address", e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                  rows={3}
                />
              </label>
              <div>
                <p className="text-sm font-medium text-slate-700">Ảnh đại diện</p>
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={formState.avatar || "https://ui-avatars.com/api/?name=Tiki"}
                    alt="avatar preview"
                    className="h-16 w-16 rounded-full object-cover"
                  />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} />
                </div>
              </div>
              <button
                onClick={handleUpdate}
                className="rounded-full bg-tikiBlue px-6 py-3 text-sm font-semibold text-white shadow"
              >
                Lưu thay đổi
              </button>
            </div>
          </Loading>
        )}

        {activeTab === "orders" && renderOrders()}

        {activeTab === "addresses" && renderAddresses()}
      </section>
    </div>
  );
};

export default ProfilePage;
