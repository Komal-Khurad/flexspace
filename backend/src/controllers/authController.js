const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../config/jwt");

const generateToken = (userId) => {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: "7d" });
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ status: "error", message: "Please provide name, email, and password" });
    }
    if (role && !["StudioOwner", "Client"].includes(role)) {
      return res.status(400).json({ status: "error", message: "Role must be StudioOwner or Client" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ status: "error", message: "Email is already registered" });
    }

    const user = new User({
      name,
      email,
      password,
      role: role || "StudioOwner"
    });

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      status: "success",
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      },
      message: "User registered successfully"
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ status: "error", message: "Please provide email and password" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ status: "error", message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ status: "error", message: "Invalid email or password" });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      status: "success",
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      },
      message: "Logged in successfully"
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
const logout = async (req, res, next) => {
  try {
    await RevokedToken.create({
      tokenHash: req.auth.tokenHash,
      expiresAt: req.auth.expiresAt,
    });

    return res.status(200).json({
      status: "success",
      message: "Logged out successfully",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({
        status: "success",
        message: "Logged out successfully",
      });
    }
    return next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
};
