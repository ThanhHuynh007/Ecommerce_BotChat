import { axiosClient } from "../config/api";
import { axiosJWT } from "./UserService";

export const loginAdmin = (payload) =>
  axiosClient.post("/admin/sign-in", payload).then((res) => res.data);

export const getAdminUsers = (token, params = {}) =>
  axiosJWT.get("/admin/users", {
    headers: { token: `Bearer ${token}` },
    params,
  }).then((res) => res.data);

export const getAdminUserDetails = (id, token) =>
  axiosJWT.get(`/admin/users/${id}`, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const deleteAdminUser = (id, token) =>
  axiosJWT.delete(`/admin/users/${id}`, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const deleteManyAdminUsers = (payload, token) =>
  axiosJWT.post(`/admin/users/delete-many`, payload, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const getAdminProducts = (token, params = {}) =>
  axiosJWT.get("/admin/products", {
    headers: { token: `Bearer ${token}` },
    params,
  }).then((res) => res.data);

export const createAdminProduct = (payload, token) =>
  axiosJWT.post("/admin/products", payload, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const updateAdminProduct = (id, payload, token) =>
  axiosJWT.put(`/admin/products/${id}`, payload, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const deleteAdminProduct = (id, token) =>
  axiosJWT.delete(`/admin/products/${id}`, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const deleteManyAdminProducts = (payload, token) =>
  axiosJWT.post(`/admin/products/delete-many`, payload, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const getAdminProductTypes = (token) =>
  axiosJWT.get("/admin/products/types", {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const getAdminOrders = (token, params = {}) =>
  axiosJWT.get("/admin/orders", {
    headers: { token: `Bearer ${token}` },
    params,
  }).then((res) => res.data);

export const getAdminOrderDetails = (id, token) =>
  axiosJWT.get(`/admin/orders/${id}`, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);

export const cancelAdminOrder = (payload, token) =>
  axiosJWT.post("/admin/orders/cancel", payload, {
    headers: { token: `Bearer ${token}` },
  }).then((res) => res.data);
