const env = require('./env');

module.exports = {
  model: env.openAI.model,
  maxTokens: env.openAI.maxTokens,
};
