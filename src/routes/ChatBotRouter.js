const express = require("express");
const router = express.Router();
const { chatWithBot, submitFeedback } = require("../controller/ChatbotController");

router.post("/", chatWithBot); // ✅ sửa lại từ /chatbot → /
router.post("/feedback", submitFeedback);

module.exports = router;
