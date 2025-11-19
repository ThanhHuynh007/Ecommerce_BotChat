import { axiosJWT } from "./UserService";

const authHeaders = (token) => ({
  headers: {
    token: `Bearer ${token}`,
  },
});

export const getAddresses = async (userId, token) => {
  const res = await axiosJWT.get(`/address/${userId}`, authHeaders(token));
  return res.data;
};

export const addAddress = async (userId, payload, token) => {
  const res = await axiosJWT.post(
    `/address/${userId}`,
    payload,
    authHeaders(token)
  );
  return res.data;
};

export const updateAddress = async (userId, addressId, payload, token) => {
  const res = await axiosJWT.put(
    `/address/${userId}/${addressId}`,
    payload,
    authHeaders(token)
  );
  return res.data;
};

export const deleteAddress = async (userId, addressId, token) => {
  const res = await axiosJWT.delete(
    `/address/${userId}/${addressId}`,
    authHeaders(token)
  );
  return res.data;
};

export const setDefaultAddress = async (userId, addressId, body, token) => {
  const res = await axiosJWT.patch(
    `/address/${userId}/${addressId}/default`,
    body,
    authHeaders(token)
  );
  return res.data;
};
