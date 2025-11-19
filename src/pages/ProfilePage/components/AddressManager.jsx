import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useMutationHooks } from "../../../hooks/useMutationHook";
import * as AddressService from "../../../services/AddressService";
import Loading from "../../../components/LoadingComponent/Loading";
import * as message from "../../../components/Message/Message";

const EMPTY_FORM = {
  label: "",
  recipientName: "",
  phone: "",
  province: "",
  district: "",
  ward: "",
  addressLine: "",
  postalCode: "",
  note: "",
  isDefault: false,
};

const AddressManager = ({ addresses = [], isLoading, refetchAddresses }) => {
  const user = useSelector((state) => state.user);
  const [formMode, setFormMode] = useState(null); // null | 'add' | 'edit'
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const addMutation = useMutationHooks((payload) =>
    AddressService.addAddress(user.id, payload, user.access_token)
  );

  const updateMutation = useMutationHooks(({ addressId, payload }) =>
    AddressService.updateAddress(
      user.id,
      addressId,
      payload,
      user.access_token
    )
  );

  const deleteMutation = useMutationHooks((addressId) =>
    AddressService.deleteAddress(user.id, addressId, user.access_token)
  );

  const defaultMutation = useMutationHooks(({ addressId, isDefault }) =>
    AddressService.setDefaultAddress(
      user.id,
      addressId,
      { isDefault },
      user.access_token
    )
  );

  const handleChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormState(EMPTY_FORM);
    setFormMode(null);
    setEditingAddressId(null);
  };

  const handleSubmit = () => {
    if (!formState.recipientName || !formState.phone || !formState.addressLine) {
      message.error("Vui lòng nhập đủ thông tin bắt buộc");
      return;
    }

    if (formMode === "edit" && editingAddressId) {
      updateMutation.mutate(
        { addressId: editingAddressId, payload: formState },
        {
          onSuccess: (res) => {
            if (res?.status === "OK") {
              message.success("Đã cập nhật địa chỉ");
              resetForm();
              refetchAddresses?.();
            } else {
              message.error(res?.message || "Không thể cập nhật địa chỉ");
            }
          },
          onError: () => message.error("Không thể cập nhật địa chỉ"),
        }
      );
    } else {
      addMutation.mutate(formState, {
        onSuccess: (res) => {
          if (res?.status === "OK") {
            message.success("Đã lưu địa chỉ mới");
            resetForm();
            refetchAddresses?.();
          } else {
            message.error(res?.message || "Không thể lưu địa chỉ");
          }
        },
        onError: () => message.error("Không thể lưu địa chỉ"),
      });
    }
  };

  const handleDelete = (addressId) => {
    deleteMutation.mutate(addressId, {
      onSuccess: (res) => {
        if (res?.status === "OK") {
          message.success("Đã xoá địa chỉ");
          if (editingAddressId === addressId) {
            resetForm();
          }
          refetchAddresses?.();
        } else {
          message.error(res?.message || "Không thể xoá địa chỉ");
        }
      },
      onError: () => message.error("Không thể xoá địa chỉ"),
    });
  };

  const handleSetDefault = (addressId, current) => {
    if (current) return;
    defaultMutation.mutate(
      { addressId, isDefault: true },
      {
        onSuccess: (res) => {
          if (res?.status === "OK") {
            message.success("Đã đặt làm địa chỉ mặc định");
            refetchAddresses?.();
          } else {
            message.error(res?.message || "Không thể cập nhật");
          }
        },
        onError: () => message.error("Không thể cập nhật địa chỉ"),
      }
    );
  };

  const startAdd = () => {
    setFormMode("add");
    setFormState(EMPTY_FORM);
    setEditingAddressId(null);
  };

  const startEdit = (address) => {
    setFormMode("edit");
    setEditingAddressId(address?.id || address?._id);
    setFormState({
      label: address?.label || "",
      recipientName: address?.recipientName || "",
      phone: address?.phone || "",
      province: address?.province || "",
      district: address?.district || "",
      ward: address?.ward || "",
      addressLine: address?.addressLine || "",
      postalCode: address?.postalCode || "",
      note: address?.note || "",
      isDefault: Boolean(address?.isDefault),
    });
  };

  const isAdding = formMode === "add";
  const isEditing = formMode === "edit";
  const isSubmitting = addMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Địa chỉ đã lưu</h3>
            <p className="text-sm text-slate-500">
              Quản lý địa chỉ giao hàng của bạn. Có thể đặt nhiều địa chỉ và chọn mặc định.
            </p>
          </div>
          <div className="flex gap-2">
            {formMode && (
              <button
                onClick={resetForm}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500"
              >
                Huỷ
              </button>
            )}
            <button
              onClick={startAdd}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-tikiBlue"
            >
              + Thêm địa chỉ
            </button>
          </div>
        </div>

        {isLoading ? (
          <p className="mt-6 text-sm text-slate-500">Đang tải danh sách địa chỉ...</p>
        ) : addresses?.length ? (
          <div className="mt-4 space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr?.id || addr?._id}
                className={`rounded-2xl border p-4 text-sm shadow-sm ${
                  addr?.isDefault ? "border-tikiBlue bg-tikiBlue/5" : "border-slate-200"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-slate-800">
                      {addr?.recipientName} - {addr?.phone}
                    </p>
                    <p className="text-slate-500">
                      {addr?.addressLine}, {addr?.ward} {addr?.district}, {addr?.province}
                    </p>
                    {addr?.postalCode && (
                      <p className="text-xs text-slate-400">Mã bưu chính: {addr?.postalCode}</p>
                    )}
                    {addr?.note && (
                      <p className="text-xs text-slate-400">Ghi chú: {addr?.note}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 text-xs">
                    {addr?.isDefault && (
                      <span className="rounded-full bg-tikiBlue px-3 py-1 text-white">
                        Mặc định
                      </span>
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(addr)}
                        className="rounded-full border border-slate-200 px-3 py-1 text-slate-600 hover:border-tikiBlue hover:text-tikiBlue"
                      >
                        Chỉnh sửa
                      </button>
                      <button
                        onClick={() => handleSetDefault(addr?.id || addr?._id, addr?.isDefault)}
                        className="rounded-full border border-slate-200 px-3 py-1 text-slate-600 hover:border-tikiBlue hover:text-tikiBlue"
                      >
                        Đặt mặc định
                      </button>
                      <button
                        onClick={() => handleDelete(addr?.id || addr?._id)}
                        className="rounded-full border border-red-200 px-3 py-1 text-red-500 hover:border-red-500"
                      >
                        Xoá
                      </button>
                    </div>
                  </div>
                </div>
                {addr?.label && (
                  <p className="mt-2 text-xs text-slate-400">Loại: {addr.label}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
            Bạn chưa lưu địa chỉ nào.
          </div>
        )}
      </div>

      {(isAdding || isEditing) && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h4 className="text-lg font-semibold text-slate-800">
            {isEditing ? "Cập nhật địa chỉ" : "Thêm địa chỉ mới"}
          </h4>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700">Tên địa chỉ</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                placeholder="Nhà riêng, Công ty"
                value={formState.label}
                onChange={(e) => handleChange("label", e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Người nhận</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                value={formState.recipientName}
                onChange={(e) => handleChange("recipientName", e.target.value)}
                placeholder="Họ và tên"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Số điện thoại</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                value={formState.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="Số điện thoại"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Tỉnh / Thành</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                value={formState.province}
                onChange={(e) => handleChange("province", e.target.value)}
                placeholder="VD: TP.HCM"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Quận / Huyện</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                value={formState.district}
                onChange={(e) => handleChange("district", e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Phường / Xã</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                value={formState.ward}
                onChange={(e) => handleChange("ward", e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium text-slate-700">Địa chỉ chi tiết</label>
            <textarea
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
              rows={3}
              value={formState.addressLine}
              onChange={(e) => handleChange("addressLine", e.target.value)}
              placeholder="Số nhà, tên đường..."
            />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700">Mã bưu chính</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                value={formState.postalCode}
                onChange={(e) => handleChange("postalCode", e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Ghi chú</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-tikiBlue focus:outline-none"
                value={formState.note}
                onChange={(e) => handleChange("note", e.target.value)}
              />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={formState.isDefault}
              onChange={(e) => handleChange("isDefault", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-tikiBlue focus:ring-tikiBlue"
            />
            Đặt làm địa chỉ mặc định
          </label>
          <Loading isPending={isSubmitting}>
            <div className="mt-4 flex gap-3">
              <button
                onClick={handleSubmit}
                className="rounded-2xl bg-tikiBlue px-6 py-2 text-sm font-semibold text-white shadow"
              >
                {isEditing ? "Cập nhật" : "Lưu địa chỉ"}
              </button>
              <button
                onClick={resetForm}
                className="rounded-2xl border border-slate-200 px-6 py-2 text-sm font-semibold text-slate-600"
              >
                Huỷ
              </button>
            </div>
          </Loading>
        </div>
      )}
    </div>
  );
};

export default AddressManager;
