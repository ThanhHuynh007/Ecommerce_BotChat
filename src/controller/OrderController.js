const OrderService = require('../services/OrderService');
const { success, error } = require('../utils/response');

const createOrder = async (req, res) => {
  try {
    const { paymentMethod, itemsPrice, shippingPrice, totalPrice, fullName, address, city, phone } = req.body;
    if (!paymentMethod || !itemsPrice || !shippingPrice || !totalPrice || !fullName || !address || !city || !phone) {
      return error(res, 'The input is required');
    }
    const response = await OrderService.createOrder(req.body);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const getAllOrderDetails = async (req, res) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      return error(res, 'The userId is required');
    }
    const response = await OrderService.getAllOrderDetails(userId);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const getDetailsOrder = async (req, res) => {
  try {
    const orderId = req.params.id;
    if (!orderId) {
      return error(res, 'The userId is required');
    }
    const response = await OrderService.getOrderDetails(orderId);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const cancelOrderDetails = async (req, res) => {
  try {
    const data = req.body.orderItems;
    const orderId = req.body.orderId;
    if (!orderId) {
      return error(res, 'The orderId is required');
    }
    const response = await OrderService.cancelOrderDetails(orderId, data);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const getAllOrder = async (_req, res) => {
  try {
    const data = await OrderService.getAllOrder();
    return success(res, 'SUCCESS', data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

module.exports = {
  createOrder,
  getAllOrderDetails,
  getDetailsOrder,
  cancelOrderDetails,
  getAllOrder,
};
