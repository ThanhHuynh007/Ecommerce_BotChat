import { axiosClient } from "../config/api";
import { axiosJWT } from "./UserService";

export const getAllProduct = async (search = "", limit = 20) => {
  if (typeof search === "object" && search !== null) {
    return getProducts(search);
  }
  const params = new URLSearchParams();
  params.append("limit", limit);
  if (search) {
    params.append("filter", "name");
    params.append("filter", search);
  }
  const res = await axiosClient.get(`/product/get-all?${params.toString()}`);
  return res.data;
};

export const getProducts = async (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, value);
    }
  });
  const res = await axiosClient.get(`/product/get-all?${searchParams.toString()}`);
  return res.data;
};

export const getProductType = async (type, page = 1, limit = 20) => {
  if (!type) return { data: [] };
  const res = await axiosClient.get(
    `/product/get-all?filter=type&filter=${type}&limit=${limit}&page=${page}`
  );
  return res.data;
};

export const createProduct = async (data, token) => {
  const res = await axiosJWT.post(`/product/create`, data, {
    headers: { token: `Bearer ${token}` },
  });
  return res.data;
};

export const getDetailsProduct = async (id) => {
  const res = await axiosClient.get(`/product/get-details/${id}`);
  return res.data;
};

export const updateProduct = async (id, access_token, data) => {
  const res = await axiosJWT.put(`/product/update/${id}`, data, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });
  return res.data;
};

export const deleteProduct = async (id, access_token) => {
  const res = await axiosJWT.delete(`/product/delete/${id}`, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });
  return res.data;
};

export const deleteManyProduct = async (data, access_token) => {
  const res = await axiosJWT.post(`/product/delete-many`, data, {
    headers: {
      token: `Bearer ${access_token}`,
    },
  });
  return res.data;
};

export const getAllTypeProduct = async () => {
  const res = await axiosClient.get(`/product/get-all-type`);
  return res.data;
};
