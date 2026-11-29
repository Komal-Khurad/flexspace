const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const secret = process.env.JWT_SECRET || "flexspace_super_secret_jwt_key_2026";
      const decoded = jwt.verify(token, secret);

      req.user = await User.findById(decoded.userId).select("-password");
      if (!req.user) {
        return res.status(401).json({ status: "error", message: "Not authorized, user not found" });
      }

      return next();
    } catch (error) {
      console.error("[Auth Middleware Error]", error.message);
      return res.status(401).json({ status: "error", message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ status: "error", message: "Not authorized, no token provided" });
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
