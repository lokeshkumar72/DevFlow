const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const generateAccessToken = (userId, sessionId) => {
  return jwt.sign(
    {
      userId: userId.toString(),
      sessionId: sessionId.toString(),
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_TTL || "10m",
    },
  );
};

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

const hashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const getRefreshTokenExpiry = (rememberMe = false) => {
  const days = rememberMe
    ? Number(process.env.REFRESH_TOKEN_DAYS || 7)
    : 1;

  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

const getRefreshCookieOptions = (rememberMe = false) => {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/auth",
  };

  if (rememberMe) {
    options.maxAge =
      Number(process.env.REFRESH_TOKEN_DAYS || 7) *
      24 *
      60 *
      60 *
      1000;
  }

  return options;
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
  getRefreshCookieOptions,
};
