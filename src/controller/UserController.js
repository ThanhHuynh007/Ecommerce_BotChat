const UserService = require("../services/UserService");
const JwtService = require("../services/JwtService");
const env = require("../config/env");
const { success, error } = require("../utils/response");

const setRefreshTokenCookie = (res, token) => {
  if (!token) return;
  res.cookie("refresh_token", token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "strict",
  });
};

const sendLoginResponse = (res, response) => {
  if (!response) {
    return success(res, "SUCCESS", null);
  }
  const { refresh_token, ...payload } = response;
  setRefreshTokenCookie(res, refresh_token);
  const responseMessage = payload.message || "SUCCESS";
  return success(res, responseMessage, payload);
};

const validateLoginInput = (email, password) => {
  const reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !password) {
    return "The input is required";
  }
  if (!reg.test(email)) {
    return "The input is email";
  }
  return null;
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, phone } = req.body;
    const reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isCheckEmail = reg.test(email);
    if (!email || !password || !confirmPassword) {
      return error(res, "The input is required");
    } else if (!isCheckEmail) {
      return error(res, "The input is email");
    } else if (password !== confirmPassword) {
      return error(res, "The password is equal confirmPassword");
    }
    const response = await UserService.createUser(req.body);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const validationMessage = validateLoginInput(email, password);
    if (validationMessage) {
      return error(res, validationMessage);
    }
    const response = await UserService.loginUser(req.body);
    return sendLoginResponse(res, response);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const validationMessage = validateLoginInput(email, password);
    if (validationMessage) {
      return error(res, validationMessage);
    }
    const response = await UserService.loginUser(req.body);
    if (response?.user && !response.user.isAdmin) {
      return error(res, "The account is not permitted", 403);
    }
    return sendLoginResponse(res, response);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const data = req.body;
    if (!userId) {
      return error(res, "The userId is required");
    }
    const response = await UserService.updateUser(userId, data);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      return error(res, "The userId is required");
    }
    const response = await UserService.deleteUser(userId);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const deleteMany = async (req, res) => {
  try {
    const ids = req.body.ids;
    if (!ids) {
      return error(res, "The ids is required");
    }
    const response = await UserService.deleteManyUser(ids);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const getAllUser = async (req, res) => {
  try {
    const response = await UserService.getAllUser();
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const getDetailsUser = async (req, res) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      return error(res, "The userId is required");
    }
    const response = await UserService.getDetailsUser(userId);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refresh_token;
    if (!token) {
      return error(res, "The token is required");
    }
    const response = await JwtService.refreshTokenJwtService(token);
    return success(res, response.message, response.access_token ? { access_token: response.access_token } : null);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const logoutUser = async (req, res) => {
  try {
    res.clearCookie("refresh_token");
    return success(res, "Logout successfully");
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

module.exports = {
  createUser,
  loginUser,
  loginAdmin,
  updateUser,
  deleteUser,
  getAllUser,
  getDetailsUser,
  refreshToken,
  logoutUser,
  deleteMany,
};
