process.env.OPENAI_API_KEY = 'test-key';
process.env.OPENAI_MODEL = 'gpt-test';
process.env.OPENAI_MAX_TOKENS = '128';

jest.mock('../src/models/ProductModel', () => ({
  find: jest.fn(),
}));
jest.mock('../src/models/ChatbotLog', () => ({
  create: jest.fn(() => Promise.resolve()),
}));
jest.mock('axios', () => ({
  post: jest.fn(),
}));
jest.mock('../src/utils/conversationStore', () => ({
  loadHistory: jest.fn(() => Promise.resolve([])),
  storeHistory: jest.fn(() => Promise.resolve()),
}));
jest.mock('../src/utils/profileStore', () => ({
  loadProfile: jest.fn(() => Promise.resolve(null)),
  storeProfile: jest.fn(() => Promise.resolve()),
  mergeProfile: jest.fn(() => ({})),
}));

const Product = require('../src/models/ProductModel');
const axios = require('axios');
const ChatbotLog = require('../src/models/ChatbotLog');
const ChatBotService = require('../src/services/ChatbotService');

const mockInventory = [
  {
    _id: '1',
    name: 'iPhone 15 Pro Max',
    type: 'phone',
    price: 30000000,
    image: 'https://example.com/iphone.jpg',
    description: 'Flagship phone',
  },
];

const mockQuery = () => {
  const chain = {
    select: () => chain,
    limit: () => chain,
    sort: () => chain,
    lean: () => Promise.resolve(mockInventory),
  };
  return chain;
};

describe('ChatBotService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Product.find.mockReturnValue(mockQuery());
  });

  test('askOpenAI returns structured response when API succeeds', async () => {
    axios.post
      .mockResolvedValueOnce({ data: { results: [{ flagged: false }] } })
      .mockResolvedValueOnce({
        data: {
          choices: [
            {
              message: {
                content: JSON.stringify({
                  reply: 'Xin chào',
                  products: [],
                  actions: [{ type: 'SUGGEST_PRODUCT', label: 'Xem sản phẩm' }],
                }),
              },
            },
          ],
        },
      });

    const result = await ChatBotService.askOpenAI('Tư vấn iPhone', 'session-1');

    expect(result.status).toBe('OK');
    expect(result.reply).toBe('Xin chào');
    expect(result.actions.length).toBeGreaterThan(0);
    expect(Product.find).toHaveBeenCalled();
    expect(axios.post).toHaveBeenCalledTimes(2);
    expect(ChatbotLog.create).toHaveBeenCalled();
  });
});
