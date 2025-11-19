import axios from "axios";
import { API_BASE_URL, axiosClient } from "../config/api";

export const axiosJWT = axios.create({
  baseURL: API_BASE_URL,
});

export const loginUser = async (data) => {
  const res = await axiosClient.post("/user/sign-in", data);
  return res.data;
};

export const signupUser = async (data) => {
  const res = await axiosClient.post("/user/sign-up", data);
  return res.data;
};

export const getDetailsUser = async (id, access_token) => {
  const res = await axiosJWT.get(`/user/get-details/${id}`, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });
  return res.data;
};

export const deleteUser = async (id, access_token, data) => {
  const res = await axiosJWT.delete(`/user/delete-user/${id}`, {
    headers: {
      token: `Bearer ${access_token}`,
    },
    data,
  });
  return res.data;
};

export const getAllUser = async (access_token) => {
  const res = await axiosJWT.get(`/user/getAll`, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });
  return res.data;
};

export const refreshToken = async () => {
  const res = await axios.post(`${API_BASE_URL}/user/refresh-token`, null, {
    withCredentials: true,
  });
  return res.data;
};

export const logoutUser = async () => {
  const res = await axiosClient.post(`/user/log-out`);
  return res.data;
};

export const updateUser = async (id, data, access_token) => {
  const res = await axiosJWT.put(`/user/update-user/${id}`, data, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });

  return res.data;
};

export const deleteManyUser = async (data, access_token) => {
  const res = await axiosJWT.post(`/user/delete-many`, data, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });
  return res.data;
};

export const addAddress = async (userId, payload, access_token) => {
  const res = await axiosJWT.post(`/user/add-address/${userId}`, payload, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });
  return res.data;
};
