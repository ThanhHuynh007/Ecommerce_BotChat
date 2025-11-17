jest.mock('../src/models/UserModel', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
}));
jest.mock('bcrypt', () => ({
  hashSync: jest.fn(() => 'hashed'),
  compareSync: jest.fn(() => true),
}));
jest.mock('../src/services/JwtService', () => ({
  genneralAccessToken: jest.fn(() => Promise.resolve('access')),
  genneralRefreshToken: jest.fn(() => Promise.resolve('refresh')),
}));

const UserService = require('../src/services/UserService');
const User = require('../src/models/UserModel');
const bcrypt = require('bcrypt');
const JwtService = require('../src/services/JwtService');

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('createUser returns error when email already used', async () => {
    User.findOne.mockResolvedValueOnce({ _id: '1', email: 'test@example.com' });

    const result = await UserService.createUser({ email: 'test@example.com', password: '123456' });

    expect(result.status).toBe('ERR');
    expect(result.message).toBe('The email is already used');
  });

  test('loginUser returns tokens when credentials valid', async () => {
    const mockUser = { id: '1', isAdmin: false, password: 'hashed' };
    User.findOne.mockResolvedValueOnce(mockUser);
    bcrypt.compareSync.mockReturnValue(true);
    JwtService.genneralAccessToken.mockResolvedValue('access');
    JwtService.genneralRefreshToken.mockResolvedValue('refresh');

    const result = await UserService.loginUser({ email: 'test@example.com', password: '123456' });

    expect(result.status).toBe('OK');
    expect(result.access_token).toBe('access');
    expect(result.refresh_token).toBe('refresh');
  });
});
