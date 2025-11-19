const AddressService = require("../services/AddressService");
const { success, error } = require("../utils/response");

const createAddress = async (req, res) => {
  try {
    const userId = req.params.userId;
    const response = await AddressService.createAddress(userId, req.body);
    if (response.status !== "OK") {
      return error(res, response.message || "ERROR");
    }
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const getAddresses = async (req, res) => {
  try {
    const userId = req.params.userId;
    const response = await AddressService.getAddresses(userId);
    if (response.status !== "OK") {
      return error(res, response.message || "ERROR");
    }
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const updateAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    const response = await AddressService.updateAddress(userId, addressId, req.body);
    if (response.status !== "OK") {
      return error(res, response.message || "ERROR");
    }
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const deleteAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    const response = await AddressService.deleteAddress(userId, addressId);
    if (response.status !== "OK") {
      return error(res, response.message || "ERROR");
    }
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const setDefaultAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    const shouldBeDefault =
      typeof req.body?.isDefault === "boolean" ? req.body.isDefault : true;
    const response = await AddressService.setDefaultAddress(userId, addressId, shouldBeDefault);
    if (response.status !== "OK") {
      return error(res, response.message || "ERROR");
    }
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

module.exports = {
  createAddress,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
