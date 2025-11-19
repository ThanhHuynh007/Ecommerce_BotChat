import { Form } from "antd";
import {
  DeleteOutlined,
  MinusOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  decreaseAmount,
  increaseAmount,
  removeAllOrderProduct,
  removeOrderProduct,
  selectedOrder,
} from "../../redux/slices/orderSlide";
import { convertPrice } from "../../utils";
import ModalComponent from "../../components/ModalComponent/ModalComponent";
import InputComponent from "../../components/InputComponent/InputComponent";
import { useMutationHooks } from "../../hooks/useMutationHook";
import * as UserService from "../../services/UserService";
import Loading from "../../components/LoadingComponent/Loading";
import * as message from "../../components/Message/Message";
import { updateUser } from "../../redux/slices/userSlide";
import { useNavigate } from "react-router-dom";

const OrderPage = () => {
  const order = useSelector((state) => state.order);
  const user = useSelector((state) => state.user);
  const [listChecked, setListChecked] = useState([]);
  const [isOpenModalUpdateInfo, setIsOpenModalUpdateInfo] = useState(false);
  const [stateUserDetails, setStateUserDetails] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
  });
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const dispatch = useDispatch();

  const onChange = useCallback((e) => {
    const value = e.target.value;
    setListChecked((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  }, []);

  const handleOnchangeCheckAll = useCallback((e) => {
    if (e.target.checked) {
      const newListChecked = order?.orderItems?.map((item) => item?.product) || [];
      setListChecked(newListChecked);
    } else {
      setListChecked([]);
    }
  }, [order?.orderItems]);

  const handleChangeCount = useCallback(
    (type, idProduct, limited) => {
      if (type === "increase" && !limited) {
        dispatch(increaseAmount({ idProduct }));
      } else if (type === "decrease" && !limited) {
        dispatch(decreaseAmount({ idProduct }));
      }
    },
    [dispatch]
  );

  const handleDeleteOrder = useCallback(
    (idProduct) => {
      dispatch(removeOrderProduct({ idProduct }));
    },
    [dispatch]
  );

  const handleRemoveAllOrder = useCallback(() => {
    if (listChecked?.length > 0) {
      dispatch(removeAllOrderProduct({ listChecked }));
    }
  }, [dispatch, listChecked]);

  useEffect(() => {
    dispatch(selectedOrder({ listChecked }));
  }, [listChecked, dispatch]);

  useEffect(() => {
    if (isOpenModalUpdateInfo) {
      const newDetails = {
        city: user?.city || "",
        name: user?.name || "",
        address: user?.address || "",
        phone: user?.phone || "",
      };
      setStateUserDetails(newDetails);
      form.setFieldsValue(newDetails);
    }
  }, [isOpenModalUpdateInfo, user, form]);

  const handleChangeAddress = useCallback(() => {
    setIsOpenModalUpdateInfo(true);
  }, []);

  const priceMemo = useMemo(() => {
    const result = order?.orderItemsSlected?.reduce((total, cur) => {
      return total + cur.price * cur.amount;
    }, 0);
    return result || 0;
  }, [order?.orderItemsSlected]);

  const priceDiscountMemo = useMemo(() => {
    const result = order?.orderItemsSlected?.reduce((total, cur) => {
      const totalDiscount = cur.discount ? cur.discount : 0;
      return total + (cur.price * cur.amount * totalDiscount) / 100;
    }, 0);
    return Number(result) || 0;
  }, [order?.orderItemsSlected]);

  const diliveryPriceMemo = useMemo(() => {
    if (priceMemo >= 20000 && priceMemo < 500000) {
      return 10000;
    } else if (priceMemo >= 500000 || order?.orderItemsSlected?.length === 0) {
      return 0;
    } else {
      return 20000;
    }
  }, [priceMemo, order?.orderItemsSlected]);

  const totalPriceMemo = useMemo(() => {
    return (
      Number(priceMemo) - Number(priceDiscountMemo) + Number(diliveryPriceMemo)
    );
  }, [priceMemo, priceDiscountMemo, diliveryPriceMemo]);

  const handleAddCard = useCallback(() => {
    if (!order?.orderItemsSlected?.length) {
      message.error("Vui lòng chọn sản phẩm");
    } else if (!user?.phone || !user?.address || !user?.name || !user?.city) {
      setIsOpenModalUpdateInfo(true);
    } else {
      navigate("/payment");
    }
  }, [order?.orderItemsSlected, user, navigate]);

  const mutationUpdate = useMutationHooks((data) => {
    const { id, token, ...rests } = data;
    return UserService.updateUser(id, { ...rests }, token);
  });

  const { isPending, data } = mutationUpdate;

  const handleCancleUpdate = useCallback(() => {
    setStateUserDetails({
      name: "",
      phone: "",
      address: "",
      city: "",
    });
    form.resetFields();
    setIsOpenModalUpdateInfo(false);
  }, [form]);

  const handleUpdateInforUser = useCallback(() => {
    const { name, address, city, phone } = stateUserDetails;
    if (name && address && city && phone) {
      mutationUpdate.mutate(
        { id: user?.id, token: user?.access_token, ...stateUserDetails },
        {
          onSuccess: () => {
            dispatch(updateUser({ name, address, city, phone }));
            setIsOpenModalUpdateInfo(false);
          },
        }
      );
    }
  }, [stateUserDetails, user, dispatch, mutationUpdate]);

  const handleOnchangeDetails = useCallback((e) => {
    setStateUserDetails((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }, []);

  const deliveryBenefits = [
    {
      label: "Dưới 200K",
      description: "Phí 20.000đ",
      active: diliveryPriceMemo === 20000,
    },
    {
      label: "200K - 500K",
      description: "Phí 10.000đ",
      active: diliveryPriceMemo === 10000,
    },
    {
      label: "Trên 500K",
      description: "Free ship",
      active: diliveryPriceMemo === 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-4">
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">
              Ưu đãi giao hàng
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {deliveryBenefits.map((benefit) => (
                <div
                  key={benefit.label}
                  className={`rounded-2xl border p-3 text-sm ${
                    benefit.active
                      ? "border-tikiBlue bg-tikiBlue/5 text-tikiBlue"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <p className="font-semibold">{benefit.label}</p>
                  <p>{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 text-sm font-semibold text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  onChange={handleOnchangeCheckAll}
                  checked={
                    order?.orderItems?.length > 0 &&
                    listChecked?.length === order?.orderItems?.length
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                Tất cả ({order?.orderItems?.length || 0} sản phẩm)
              </label>
              <div className="flex flex-1 items-center justify-end gap-6 text-xs text-slate-400">
                <span className="hidden sm:block">Đơn giá</span>
                <span className="hidden sm:block">Số lượng</span>
                <span className="hidden sm:block">Thành tiền</span>
                <button
                  onClick={handleRemoveAllOrder}
                  className="text-slate-400 hover:text-tikiOrange"
                >
                  <DeleteOutlined />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {order?.orderItems?.length ? (
                order?.orderItems?.map((item) => (
                  <div
                    key={item?.product}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-100 p-4 shadow-sm sm:flex-row"
                  >
                    <label className="flex items-start gap-3 sm:w-1/2">
                      <input
                        type="checkbox"
                        value={item?.product}
                        checked={listChecked.includes(item?.product)}
                        onChange={onChange}
                        className="mt-2 h-4 w-4 rounded border-slate-300"
                      />
                      <img
                        src={item?.image}
                        alt={item?.name}
                        className="h-24 w-24 rounded-2xl object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-slate-800">
                          {item?.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item?.type || "Phân loại mặc định"}
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                          Giao nhanh 2h • Đổi trả 7 ngày
                        </p>
                      </div>
                    </label>
                    <div className="flex flex-1 flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {convertPrice(item?.price)}
                      </span>
                      <div className="flex items-center rounded-full border border-slate-200">
                        <button
                          className="px-3 py-2 text-slate-500"
                          onClick={() =>
                            handleChangeCount(
                              "decrease",
                              item?.product,
                              item?.amount === 1
                            )
                          }
                        >
                          <MinusOutlined />
                        </button>
                        <span className="w-10 text-center font-semibold">
                          {item?.amount}
                        </span>
                        <button
                          className="px-3 py-2 text-slate-500"
                          onClick={() =>
                            handleChangeCount(
                              "increase",
                              item?.product,
                              item?.amount === item?.countInstock
                            )
                          }
                        >
                          <PlusOutlined />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-semibold text-tikiOrange">
                          {convertPrice(item?.price * item?.amount)}
                        </p>
                        <button
                          className="text-xs text-slate-400 hover:text-tikiOrange"
                          onClick={() => handleDeleteOrder(item?.product)}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-slate-50 p-6 text-center text-slate-500">
                  Giỏ hàng trống. Hãy thêm sản phẩm để tiếp tục mua sắm.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="w-full rounded-3xl bg-white p-4 shadow-sm lg:w-[360px]">
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-800">Địa chỉ giao hàng</p>
            <p className="mt-2 text-sm">
              {user?.name} • {user?.phone}
            </p>
            <p className="text-sm text-slate-500">
              {user?.address} - {user?.city}
            </p>
            <button
              className="mt-2 text-sm font-semibold text-tikiBlue"
              onClick={handleChangeAddress}
            >
              Thay đổi
            </button>
          </div>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>Tạm tính</span>
              <span className="font-semibold text-slate-900">
                {convertPrice(priceMemo)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Giảm giá</span>
              <span className="font-semibold text-slate-900">
                {convertPrice(priceDiscountMemo)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Phí giao hàng</span>
              <span className="font-semibold text-slate-900">
                {convertPrice(diliveryPriceMemo)}
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <div>
              <p className="text-xs text-slate-400">Tổng tiền</p>
              <p className="text-2xl font-bold text-tikiOrange">
                {convertPrice(totalPriceMemo)}
              </p>
            </div>
            <p className="text-xs text-slate-400">(Đã bao gồm VAT)</p>
          </div>
          <button
            className="mt-4 w-full rounded-full bg-tikiOrange py-3 text-base font-semibold text-white shadow-lg"
            onClick={handleAddCard}
          >
            Tiến hành đặt hàng
          </button>
        </div>
      </div>

      <ModalComponent
        title="Cập nhật thông tin giao hàng"
        open={isOpenModalUpdateInfo}
        onCancel={handleCancleUpdate}
        onOk={handleUpdateInforUser}
      >
        <Loading isPending={isPending}>
          <Form
            name="basic"
            labelCol={{ span: 5 }}
            wrapperCol={{ span: 19 }}
            autoComplete="on"
            form={form}
          >
            <Form.Item
              label="Tên"
              name="name"
              rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
            >
              <InputComponent
                value={stateUserDetails.name}
                onChange={handleOnchangeDetails}
                name="name"
              />
            </Form.Item>
            <Form.Item
              label="Thành phố"
              name="city"
              rules={[{ required: true, message: "Vui lòng nhập thành phố!" }]}
            >
              <InputComponent
                value={stateUserDetails.city}
                onChange={handleOnchangeDetails}
                name="city"
              />
            </Form.Item>
            <Form.Item
              label="Số điện thoại"
              name="phone"
              rules={[{ required: true, message: "Vui lòng nhập số điện thoại!" }]}
            >
              <InputComponent
                value={stateUserDetails.phone}
                onChange={handleOnchangeDetails}
                name="phone"
              />
            </Form.Item>
            <Form.Item
              label="Địa chỉ"
              name="address"
              rules={[{ required: true, message: "Vui lòng nhập địa chỉ!" }]}
            >
              <InputComponent
                value={stateUserDetails.address}
                onChange={handleOnchangeDetails}
                name="address"
              />
            </Form.Item>
          </Form>
        </Loading>
      </ModalComponent>
    </div>
  );
};

export default OrderPage;
