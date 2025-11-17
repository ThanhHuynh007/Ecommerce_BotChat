module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  collectCoverageFrom: ['src/**/*.js', '!src/**/*.test.js'],
  modulePathIgnorePatterns: ['<rootDir>/node_modules'],
};
