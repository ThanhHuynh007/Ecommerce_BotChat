const mongoose = require('mongoose');

const chatbotLogSchema = new mongoose.Schema(
  {
    sessionId: { type: String, index: true },
    message: { type: String },
    reply: { type: String },
    status: { type: String, enum: ['OK', 'ERR'] },
    products: { type: Array, default: [] },
    actions: { type: Array, default: [] },
    channel: { type: String, default: 'web' },
    feedback: {
      helpful: { type: Boolean, default: null },
      notes: { type: String },
      productId: { type: String },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatbotLog', chatbotLogSchema);
