const axios = require("axios");
const Product = require("../models/ProductModel");
const ChatbotLog = require("../models/ChatbotLog");
const env = require("../config/env");
const chatbotConfig = require("../config/chatbot");
const { buildChatbotPrompt } = require("../constants/chatbotPrompt");
const { loadHistory, storeHistory } = require("../utils/conversationStore");
const { loadProfile, storeProfile, mergeProfile } = require("../utils/profileStore");
const logger = require("../utils/logger");

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODERATION_URL = "https://api.openai.com/v1/moderations";

const formatPrice = (value) => {
  if (typeof value !== "number" || Number.isNaN(value)) return 0;
  return Math.max(0, Math.round(value));
};

const formatImage = (value = "") => {
  if (!value) return "";
  if (value.startsWith("data:")) {
    return "embedded-image";
  }
  const trimmed = value.trim();
  return trimmed.length > 150 ? `${trimmed.slice(0, 150)}...` : trimmed;
};

const extractKeywords = (text) => {
  return (text.toLowerCase().match(/[a-z0-9à-ỹ]+/g) || [])
    .filter((word) => word.length >= 3)
    .slice(0, 5);
};

const extractPriceRange = (text = "") => {
  const matches = [];
  const regex = /(\d+(?:[.,]\d+)?)\s*(tỷ|ty|triệu|trieu|tr|million|nghìn|ngan|k)?/gi;
  let match;
  while ((match = regex.exec(text)) !== null) {
    let value = parseFloat(match[1].replace(",", "."));
    if (Number.isNaN(value)) continue;
    const unit = match[2]?.toLowerCase() || "";
    if (unit.includes("tỷ") || unit === "ty") value *= 1_000_000_000;
    else if (unit.includes("triệu") || unit === "trieu" || unit === "tr" || unit === "million")
      value *= 1_000_000;
    else if (unit.includes("ngh") || unit.includes("nga") || unit === "k") value *= 1_000;
    else if (!unit && value < 1000) continue; // tránh số nhỏ không phải giá
    matches.push(value);
  }
  if (!matches.length) return null;
  matches.sort((a, b) => a - b);
  const min = matches[0];
  const max = matches[matches.length - 1];
  if (matches.length === 1) {
    return { min: min * 0.8, max: min * 1.2 };
  }
  return { min, max };
};

const extractBrandFromName = (name = "") => {
  const cleaned = name.trim();
  if (!cleaned) return null;
  const brand = cleaned.split(/\s+/)[0];
  if (!brand) return null;
  return brand.replace(/[^a-zA-Z0-9\-]/g, "");
};

const computeBudgetFromRange = (range) => {
  if (!range) return null;
  if (range.min && range.max) return Math.round((range.min + range.max) / 2);
  if (range.min) return Math.round(range.min);
  if (range.max) return Math.round(range.max);
  return null;
};

const deriveProfileUpdate = (priceRange, keywords, products) => {
  const update = {};
  if (priceRange) {
    update.priceRange = priceRange;
    const budget = computeBudgetFromRange(priceRange);
    if (budget) update.budget = budget;
  }
  if (keywords && keywords.length) {
    update.keywords = keywords;
  }
  if (products && products.length) {
    const brands = products
      .map((item) => extractBrandFromName(item.name))
      .filter(Boolean);
    if (brands.length) {
      update.favoriteBrands = brands;
    }
  }
  return update;
};

const moderateQuestion = async (text) => {
  if (!text) return { flagged: false };
  try {
    const { data } = await axios.post(
      OPENAI_MODERATION_URL,
      {
        model: env.openAI.moderationModel,
        input: text,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.openAI.apiKey}`,
        },
      }
    );
    const flagged = data?.results?.some((item) => item.flagged);
    return { flagged: Boolean(flagged), raw: data };
  } catch (error) {
    logger.error('Moderation API error', error);
    return { flagged: false, error };
  }
};

const buildProductQuery = (keywords, priceRange) => {
  const conditions = [];
  if (keywords.length) {
    conditions.push({
      $and: keywords.map((word) => ({
        $or: [
          { name: { $regex: word, $options: "i" } },
          { type: { $regex: word, $options: "i" } },
          { description: { $regex: word, $options: "i" } },
        ],
      })),
    });
  }
  if (priceRange?.min || priceRange?.max) {
    const priceFilter = {};
    if (priceRange.min) priceFilter.$gte = priceRange.min;
    if (priceRange.max) priceFilter.$lte = priceRange.max;
    conditions.push({ price: priceFilter });
  }

  if (!conditions.length) return {};
  return { $and: conditions };
};

const fetchInventory = async (keywords = [], priceRange = null) => {
  const filter = buildProductQuery(keywords, priceRange);
  const limit = keywords.length ? 8 : 12;

  const products = await Product.find(filter)
    .select("name price image description type selled updatedAt")
    .sort(keywords.length ? { selled: -1 } : { updatedAt: -1 })
    .limit(limit)
    .lean();

  return products.map((item) => ({
    id: item._id?.toString(),
    name: item.name,
    type: item.type,
    price: formatPrice(item.price),
    image: formatImage(item.image),
    description: (item.description || "").slice(0, 160),
  }));
};

const buildFallback = (inventory, question) => {
  if (!inventory.length) {
    return {
      reply: "Xin lỗi, hiện tôi chưa có dữ liệu sản phẩm để tư vấn.",
      products: [],
      actions: [
        { type: "ASK_MORE", label: "Vui lòng mô tả nhu cầu của bạn chi tiết hơn" },
      ],
    };
  }

  const topItems = inventory.slice(0, 3);
  const productNames = topItems.map((item) => item.name).join(", ");
  const reply = `Tạm thời tôi chưa thể phản hồi yêu cầu "${question}" bằng AI. Dựa trên dữ liệu, bạn có thể cân nhắc: ${productNames}.`;
  const products = topItems.map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    image: item.image,
    reason:
      item.description ||
      `Sản phẩm ${item.name} có mức giá khoảng ${item.price.toLocaleString("vi-VN")} VND.`,
  }));
  return {
    reply,
    products,
    actions: [
      { type: "SUGGEST_PRODUCT", label: "Xem danh sách sản phẩm gợi ý" },
      { type: "ASK_MORE", label: "Chat thêm với nhân viên" },
    ],
  };
};

const askOpenAI = async (question, sessionId) => {
  let keywords = [];
  let priceRange = null;
  let existingProfile = null;
  try {
    const questionTrimmed = (question || "").trim();
    if (!questionTrimmed) {
      return {
        status: "ERR",
        message: "Empty question provided.",
      };
    }

    const moderation = await moderateQuestion(questionTrimmed);
    if (moderation.flagged) {
      return {
        status: "ERR",
        message: "Nội dung không phù hợp để tư vấn. Vui lòng điều chỉnh câu hỏi của bạn.",
      };
    }

    if (!env.openAI.apiKey) {
      logger.error("OPENAI_API_KEY is missing in environment variables.");
      return {
        status: "ERR",
        message: "Server is not configured with OpenAI credentials.",
      };
    }

    existingProfile = sessionId ? await loadProfile(sessionId) : null;
    keywords = extractKeywords(questionTrimmed);
    priceRange = extractPriceRange(questionTrimmed) || existingProfile?.priceRange || null;
    const keywordPool = keywords.length ? keywords : existingProfile?.keywords || [];
    let inventory = await fetchInventory(keywordPool, priceRange);
    if (!inventory.length) {
      inventory = await fetchInventory(); // fallback lấy sản phẩm mới nhất
    }
    if (!inventory.length) {
      return {
        status: "ERR",
        message: "No products found in database.",
      };
    }

    const promptInventory = JSON.stringify(inventory.slice(0, 6));
    const systemPrompt = buildChatbotPrompt(promptInventory);
    const history = await loadHistory(sessionId);
    const contextualHistory = history.map((item) => ({
      role: item.role,
      content: item.content,
    }));

    const { data } = await axios.post(
      OPENAI_API_URL,
      {
        model: chatbotConfig.model,
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          ...contextualHistory,
          {
            role: "user",
            content: questionTrimmed,
          },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
        max_tokens: chatbotConfig.maxTokens,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.openAI.apiKey}`,
        },
      }
    );

    const rawContent = data?.choices?.[0]?.message?.content?.trim();
    let parsedResponse;
    try {
      parsedResponse = rawContent ? JSON.parse(rawContent) : null;
    } catch (parseErr) {
      logger.warn("Failed to parse OpenAI JSON response", parseErr);
    }

    const replyText =
      parsedResponse?.reply ||
      rawContent ||
      "Xin lỗi, tôi chưa thể trả lời câu hỏi này.";

    const suggestedProducts = Array.isArray(parsedResponse?.products)
      ? parsedResponse.products
      : [];
    const actions = Array.isArray(parsedResponse?.actions)
      ? parsedResponse.actions
      : [{ type: "SUGGEST_PRODUCT", label: "Xem sản phẩm đề xuất" }];

    await storeHistory(sessionId, questionTrimmed, replyText);
    if (sessionId) {
      const profileUpdate = deriveProfileUpdate(priceRange, keywords, suggestedProducts);
      const mergedProfile = mergeProfile(existingProfile, profileUpdate);
      await storeProfile(sessionId, mergedProfile);
    }

    await ChatbotLog.create({
      sessionId,
      message: questionTrimmed,
      reply: replyText,
      status: "OK",
      products: suggestedProducts,
      actions,
    });

    return {
      status: "OK",
      message: "SUCCESS",
      reply: replyText,
      products: suggestedProducts,
      actions,
    };
  } catch (err) {
    const errorPayload = err?.response?.data || err.message || err;
    logger.error("OpenAI Error", errorPayload);

    const friendlyMessage =
      err?.response?.data?.error?.code === "rate_limit_exceeded"
        ? "Chatbot đang bị giới hạn lượt gọi API. Vui lòng thử lại sau vài giây."
        : err?.response?.data?.error?.message?.includes("Request too large")
        ? "Yêu cầu quá lớn, vui lòng hỏi cụ thể hơn."
        : "Chatbot đang tạm bận. Tôi sẽ gợi ý dựa trên dữ liệu có sẵn.";

    let inventory = [];
    try {
      inventory = await fetchInventory();
    } catch (fetchErr) {
      logger.error("Fallback inventory fetch failed", fetchErr);
    }
    const fallback = buildFallback(inventory, question);
    if (sessionId && fallback.reply) {
      await storeHistory(sessionId, question, fallback.reply);
    }

    if (sessionId) {
      const profileUpdate = deriveProfileUpdate(priceRange, keywords, []);
      const mergedProfile = mergeProfile(existingProfile, profileUpdate);
      await storeProfile(sessionId, mergedProfile);
    }

    await ChatbotLog.create({
      sessionId,
      message: question,
      reply: fallback.reply,
      status: "ERR",
      products: fallback.products,
      actions: fallback.actions,
    });

    return {
      status: "ERR",
      message: friendlyMessage,
      reply: fallback.reply,
      products: fallback.products,
      actions: fallback.actions,
    };
  }
};

const submitFeedback = async ({ sessionId, helpful, productId, productName, productPrice, notes }) => {
  if (!sessionId) {
    return { status: 'ERR', message: 'sessionId is required' };
  }

  const feedbackPayload = {
    helpful: typeof helpful === 'boolean' ? helpful : null,
    notes,
    productId: productId || null,
  };

  const latestLog = await ChatbotLog.findOneAndUpdate(
    { sessionId },
    { $set: { feedback: feedbackPayload } },
    { sort: { createdAt: -1 }, new: true }
  );

  if (!latestLog) {
    return { status: 'ERR', message: 'Session not found' };
  }

  if (!feedbackPayload.helpful || !productId || !productName) {
    return { status: 'OK', message: 'Feedback recorded' };
  }

  const existingProfile = await loadProfile(sessionId);
  const updates = {
    purchaseHistory: [
      {
        productId,
        name: productName,
        price: productPrice ? formatPrice(productPrice) : null,
        timestamp: new Date().toISOString(),
      },
    ],
  };
  const brand = extractBrandFromName(productName);
  if (brand) {
    updates.favoriteBrands = [brand];
  }
  if (productPrice) {
    updates.budget = formatPrice(productPrice);
  }

  const mergedProfile = mergeProfile(existingProfile, updates);
  await storeProfile(sessionId, mergedProfile);

  return {
    status: 'OK',
    message: 'Feedback recorded',
    data: { profile: mergedProfile },
  };
};

module.exports = { askOpenAI, submitFeedback };
