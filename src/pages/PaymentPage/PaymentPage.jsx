import { Form, Radio } from "antd";
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { convertPrice } from "../../utils";
import ModalComponent from "../../components/ModalComponent/ModalComponent";
import InputComponent from "../../components/InputComponent/InputComponent";
import { useMutationHooks } from "../../hooks/useMutationHook";
import * as UserService from "../../services/UserService";
import * as OrderService from "../../services/OrderService";
import Loading from "../../components/LoadingComponent/Loading";
import * as message from "../../components/Message/Message";
import { updateUser } from "../../redux/slices/userSlide";
import { useNavigate } from "react-router-dom";
import { removeAllOrderProduct } from "../../redux/slices/orderSlide";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import * as PaymentService from "../../services/PaymentService";

const PaymentPage = () => {
  const order = useSelector((state) => state.order);
  const user = useSelector((state) => state.user);

  const [delivery, setDelivery] = useState("fast");
  const [payment, setPayment] = useState("later_money");
  const navigate = useNavigate();
  const [paypalClientId, setPaypalClientId] = useState("");

  const [isOpenModalUpdateInfo, setIsOpenModalUpdateInfo] = useState(false);
  const [stateUserDetails, setStateUserDetails] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
  });
  const [form] = Form.useForm();

  const dispatch = useDispatch();

  useEffect(() => {
    form.setFieldsValue(stateUserDetails);
  }, [form, stateUserDetails]);

  useEffect(() => {
    if (isOpenModalUpdateInfo) {
      setStateUserDetails({
        city: user?.city,
        name: user?.name,
        address: user?.address,
        phone: user?.phone,
      });
    }
  }, [isOpenModalUpdateInfo, user]);

  const handleChangeAddress = () => {
    setIsOpenModalUpdateInfo(true);
  };

  const priceMemo = useMemo(() => {
    const result = order?.orderItemsSlected?.reduce((total, cur) => {
      return total + cur.price * cur.amount;
    }, 0);
    return result;
  }, [order]);

  const priceDiscountMemo = useMemo(() => {
    const result = order?.orderItemsSlected?.reduce((total, cur) => {
      const totalDiscount = cur.discount ? cur.discount : 0;
      return total + (cur.price * cur.amount * totalDiscount) / 100;
    }, 0);
    if (Number(result)) {
      return result;
    }
    return 0;
  }, [order]);

  const diliveryPriceMemo = useMemo(() => {
    if (priceMemo > 200000) {
      return 10000;
    } else if (priceMemo === 0) {
      return 0;
    } else {
      return 20000;
    }
  }, [priceMemo]);

  const totalPriceMemo = useMemo(() => {
    return (
      Number(priceMemo) - Number(priceDiscountMemo) + Number(diliveryPriceMemo)
    );
  }, [priceMemo, priceDiscountMemo, diliveryPriceMemo]);

  const handleAddOrder = () => {
    if (
      user?.access_token &&
      order?.orderItemsSlected?.length &&
      user?.name &&
      user?.address &&
      user?.phone &&
      user?.city &&
      priceMemo &&
      user?.id
    ) {
      mutationAddOrder.mutate({
        token: user?.access_token,
        orderItems: order?.orderItemsSlected,
        fullName: user?.name,
        address: user?.address,
        phone: user?.phone,
        city: user?.city,
        paymentMethod: payment,
        itemsPrice: priceMemo,
        shippingPrice: diliveryPriceMemo,
        totalPrice: totalPriceMemo,
        user: user?.id,
        email: user?.email,
      });
    } else {
      message.warning("Vui lòng điền đủ thông tin giao hàng");
    }
  };

  const mutationUpdate = useMutationHooks((data) => {
    const { id, token, ...rests } = data;
    return UserService.updateUser(id, { ...rests }, token);
  });

  const mutationAddOrder = useMutationHooks((data) => {
    const { token, ...rests } = data;
    return OrderService.createOrder({ ...rests }, token);
  });

  const { isPending, data } = mutationUpdate;
  const {
    data: dataAdd,
    isPending: isPendingAddOrder,
    isSuccess,
    isError,
  } = mutationAddOrder;

  useEffect(() => {
    if (isSuccess && dataAdd?.status === "OK") {
      const arrayOrdered = [];
      order?.orderItemsSlected?.forEach((element) => {
        arrayOrdered.push(element.product);
      });
      dispatch(removeAllOrderProduct({ listChecked: arrayOrdered }));
      message.success("Đặt hàng thành công");
      navigate("/orderSuccess", {
        state: {
          delivery,
          payment,
          orders: order?.orderItemsSlected,
          totalPriceMemo: totalPriceMemo,
        },
      });
    } else if (isError) {
      console.error("Lỗi trong quá trình đặt hàng:", mutationAddOrder.error);
    }
  }, [isSuccess, isError, dataAdd, dispatch, delivery, payment, order, navigate, totalPriceMemo]);

  const handleCancleUpdate = () => {
    setStateUserDetails({
      name: "",
      email: "",
      phone: "",
      isAdmin: false,
    });
    form.resetFields();
    setIsOpenModalUpdateInfo(false);
  };

  const handleUpdateInforUser = () => {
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
  };

  const handleOnchangeDetails = (e) => {
    setStateUserDetails({
      ...stateUserDetails,
      [e.target.name]: e.target.value,
    });
  };
  const handleDilivery = (e) => {
    setDelivery(e.target.value);
  };

  const handlePayment = (e) => {
    setPayment(e.target.value);
  };

  useEffect(() => {
    const loadPaypalClientId = async () => {
      try {
        const { data } = await PaymentService.getConfig();
        setPaypalClientId(data);
      } catch (error) {
        console.error("Error fetching PayPal config:", error);
        message.error("Payment configuration error. Vui lòng thử lại.");
      }
    };

    loadPaypalClientId();
  }, []);

  const paypalAmount = useMemo(() => {
    if (!totalPriceMemo) return "0";
    const usdAmount = Math.round(totalPriceMemo / 30000);
    return usdAmount > 0 ? usdAmount.toString() : "0";
  }, [totalPriceMemo]);

  const paypalOptions = useMemo(() => {
    if (!paypalClientId) return null;
    return {
      "client-id": paypalClientId,
      currency: "USD",
    };
  }, [paypalClientId]);

  const timelineSteps = [
    { label: "Giỏ hàng", status: "done" },
    { label: "Thanh toán", status: "active" },
    { label: "Hoàn tất", status: "upcoming" },
  ];

  const paymentBenefits = [
    { title: "Hoàn tiền 5%", description: "Áp dụng cho thẻ TikiCard" },
    { title: "Giảm 30K", description: "Đơn từ 499K khi thanh toán online" },
    { title: "Freeship+", description: "Miễn phí tối đa 30K phí giao hàng" },
  ];

  return (
    <Loading isPending={isPendingAddOrder}>
      <div className="space-y-6 rounded-[32px] bg-gradient-to-b from-white via-[#f5f9ff] to-[#eef6ff] p-4 sm:p-6">
        <section className="rounded-[28px] bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-tikiBlue">
                Thanh toán an toàn
              </p>
              <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
                Xác nhận đơn hàng
              </h1>
              <p className="text-sm text-slate-500">
                Bước cuối cùng để Tiki giao hàng đến bạn nhanh nhất.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600">
              <span className="h-2 w-2 rounded-full bg-tikiBlue" />
              Bảo mật theo chuẩn PCI DSS
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {timelineSteps.map((step, index) => (
              <div
                key={step.label}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                  step.status === "done"
                    ? "border-tikiBlue/40 bg-tikiBlue/10 text-tikiBlue"
                    : step.status === "active"
                    ? "border-tikiBlue bg-white text-tikiBlue shadow"
                    : "border-slate-200 text-slate-400"
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-current text-xs">
                  {index + 1}
                </span>
                {step.label}
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Giao tới</p>
                  <p className="text-lg font-semibold text-slate-800">
                    {user?.name} • {user?.phone}
                  </p>
                  <p className="text-sm text-slate-500">
                    {user?.address} - {user?.city}
                  </p>
                </div>
                <button
                  className="text-sm font-semibold text-tikiBlue"
                  onClick={handleChangeAddress}
                >
                  Thay đổi
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-base font-semibold text-slate-800">
                Phương thức giao hàng
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3 hover:border-tikiBlue">
                  <Radio value="fast" checked={delivery === "fast"} onChange={handleDilivery} />
                  <div>
                    <p className="font-semibold text-slate-800">FAST</p>
                    <p className="text-sm text-slate-500">Giao hàng siêu tốc 2h</p>
                  </div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3 hover:border-tikiBlue">
                  <Radio value="gojek" checked={delivery === "gojek"} onChange={handleDilivery} />
                  <div>
                    <p className="font-semibold text-slate-800">GO_JEK</p>
                    <p className="text-sm text-slate-500">Giao hàng tiết kiệm</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-base font-semibold text-slate-800">
                Phương thức thanh toán
              </p>
              <div className="mt-3 space-y-3">
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3 hover:border-tikiBlue">
                  <Radio
                    value="later_money"
                    checked={payment === "later_money"}
                    onChange={handlePayment}
                  />
                  <div>
                    <p className="font-semibold text-slate-800">
                      Thanh toán khi nhận hàng
                    </p>
                    <p className="text-sm text-slate-500">
                      Kiểm tra sản phẩm trước khi thanh toán
                    </p>
                  </div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3 hover:border-tikiBlue">
                  <Radio
                    value="paypal"
                    checked={payment === "paypal"}
                    onChange={handlePayment}
                  />
                  <div>
                    <p className="font-semibold text-slate-800">
                      Thanh toán PayPal
                    </p>
                    <p className="text-sm text-slate-500">
                      Bảo mật tuyệt đối, hỗ trợ hoàn tiền
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">
              Đơn hàng của bạn
            </h3>
            <div className="mt-3 grid gap-3 rounded-2xl bg-gradient-to-r from-[#f3f8ff] to-white p-4 text-sm text-slate-600 sm:grid-cols-3">
              {paymentBenefits.map((benefit) => (
                <div key={benefit.title}>
                  <p className="text-sm font-semibold text-slate-800">
                    {benefit.title}
                  </p>
                  <p>{benefit.description}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto">
              {order?.orderItemsSlected?.map((item) => (
                <div
                  key={item.product}
                  className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-2xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800 line-clamp-2">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-400">Số lượng: {item.amount}</p>
                  </div>
                  <span className="text-sm font-semibold text-slate-800">
                    {convertPrice(item.price * item.amount)}
                  </span>
                </div>
              ))}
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
                <p className="text-3xl font-bold text-tikiOrange">
                  {convertPrice(totalPriceMemo)}
                </p>
              </div>
              <p className="text-xs text-slate-400">(Đã bao gồm VAT)</p>
            </div>
            {payment === "paypal" && paypalOptions ? (
              <div className="mt-4">
                <PayPalScriptProvider options={paypalOptions}>
                  <PayPalButtons
                    style={{ layout: "horizontal" }}
                    createOrder={(data, actions) => {
                      return actions.order.create({
                        purchase_units: [
                          {
                            amount: {
                              currency_code: "USD",
                              value: paypalAmount,
                            },
                          },
                        ],
                      });
                    }}
                    onApprove={(data, actions) => {
                      return actions.order.capture().then(() => handleAddOrder());
                    }}
                  />
                </PayPalScriptProvider>
              </div>
            ) : (
              <button
                className="mt-4 w-full rounded-full bg-tikiOrange py-3 text-base font-semibold text-white shadow-lg"
                onClick={handleAddOrder}
              >
                Xác nhận đặt hàng
              </button>
            )}
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-xs text-slate-500">
              <p className="font-semibold text-slate-700">Cam kết Tiki</p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li>Hoàn tiền 111% nếu phát hiện hàng giả</li>
                <li>Đổi trả miễn phí trong 7 ngày nếu sản phẩm lỗi</li>
                <li>Hỗ trợ 24/7 qua Tiki Care</li>
              </ul>
            </div>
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
                  value={stateUserDetails["name"]}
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
                  value={stateUserDetails["city"]}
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
    </Loading>
  );
};

export default PaymentPage;
