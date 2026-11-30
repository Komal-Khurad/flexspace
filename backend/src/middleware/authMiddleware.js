const jwt = require("jsonwebtoken");
const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const { getJwtSecret, hashToken } = require("../config/jwt");

const protect = async (req, res, next) => {
  const authorization = req.get("authorization");
  const bearerMatch = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!bearerMatch) {
    return res.status(401).json({ status: "error", message: "Not authorized, no token provided" });
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return next(error);
  }

  let decoded;
  try {
    decoded = jwt.verify(bearerMatch[1], secret);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ status: "error", message: "Not authorized, token failed" });
    }
    return next(error);
  }

  if (!decoded || typeof decoded !== "object" || !decoded.userId || !Number.isFinite(decoded.exp)) {
    return res.status(401).json({ status: "error", message: "Not authorized, token failed" });
  }

  try {
    const tokenHash = hashToken(bearerMatch[1]);
    const isRevoked = await RevokedToken.exists({ tokenHash });
    if (isRevoked) {
      return res.status(401).json({ status: "error", message: "Not authorized, session has ended" });
    }

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ status: "error", message: "Not authorized, user not found" });
    }

    req.user = user;
    req.auth = {
      tokenHash,
      expiresAt: new Date(decoded.exp * 1000),
    };
    return next();
  } catch (error) {
    return next(error);
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: "You do not have permission to perform this action"
      });
    }
    next();
  };
};

module.exports = { protect, restrictTo };
