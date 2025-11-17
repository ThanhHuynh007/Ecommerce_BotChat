const jwt = require("jsonwebtoken");
const env = require("../config/env");

const genneralAccessToken = async (payload) => {
  if (!env.tokens.access) {
    throw new Error("ACCESS_TOKEN secret is not configured");
  }
  const access_token = jwt.sign(
    {
      ...payload,
    },
    env.tokens.access,
    { expiresIn: "15m" }
  );

  return access_token;
};

const genneralRefreshToken = async (payload) => {
  if (!env.tokens.refresh) {
    throw new Error("REFRESH_TOKEN secret is not configured");
  }
  const refresh_token = jwt.sign(
    {
      ...payload,
    },
    env.tokens.refresh,
    { expiresIn: "356d" }
  );

  return refresh_token;
};

const refreshTokenJwtService = (token) => {
  return new Promise((resolve, reject) => {
    try {
      jwt.verify(token, env.tokens.refresh, async (err, user) => {
        if (err) {
          resolve({
            status: "ERR",
            message: "The authentication",
          });
          return;
        }
        const access_token = await genneralAccessToken({
          id: user?.id,
          isAdmin: user?.isAdmin,
        });
        resolve({
          status: "OK",
          message: "SUCCESS",
          access_token,
        });
      });
    } catch (e) {
      reject(e);
    }
  });
};

module.exports = {
  genneralAccessToken,
  genneralRefreshToken,
  refreshTokenJwtService,
};
