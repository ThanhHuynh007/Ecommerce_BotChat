const ChatbotService = require("../services/ChatbotService");
const { success, error } = require("../utils/response");

const chatWithBot = async (req, res) => {
  const { message, sessionId } = req.body;
  if (!message) {
    return error(res, "Message is required", 400);
  }

  const response = await ChatbotService.askOpenAI(message, sessionId);
  const payload = {
    reply: response.reply,
    products: response.products,
    actions: response.actions,
  };
  if (response.status === "ERR") {
    return error(res, response.message, 200, payload);
  }
  return success(res, response.message, payload);
};

const submitFeedback = async (req, res) => {
  const { sessionId, helpful, productId, productName, productPrice, notes } = req.body;
  if (!sessionId) {
    return error(res, "sessionId is required", 400);
  }
  const response = await ChatbotService.submitFeedback({
    sessionId,
    helpful,
    productId,
    productName,
    productPrice,
    notes,
  });
  if (response.status === "ERR") {
    return error(res, response.message, 400, response.data);
  }
  return success(res, response.message, response.data);
};

module.exports = { chatWithBot, submitFeedback };
