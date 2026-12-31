const express = require("express");
const { rateLimit } = require("express-rate-limit");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Session = require("../models/Session");
const { sendPasswordResetEmail } = require("../utils/email");
const { protect } = require("../middleware/authMiddleware");

const {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
  getRefreshCookieOptions,
} = require("../utils/tokens");

const router = express.Router();

const forgotPasswordLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false, message: { success: false, message: "Too many requests. Please try again later." } });

const resetPasswordLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false, message: { success: false, message: "Too many requests. Please try again later." } });

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 100 characters",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password is too long",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    console.error("Signup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password, rememberMe = false } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const shouldRememberMe = rememberMe === true;

    const refreshToken = generateRefreshToken();

    const session = await Session.create({
      userId: user._id,
      rememberMe: shouldRememberMe,
      refreshTokenHash: hashRefreshToken(refreshToken),
      userAgent: req.get("user-agent") || "Unknown device",
      ipAddress: req.ip || "Unknown",
      expiresAt: getRefreshTokenExpiry(shouldRememberMe),
    });

    const accessToken = generateAccessToken(
      user._id,
      session._id,
    );

    res.cookie(
      "refreshToken",
      refreshToken,
      getRefreshCookieOptions(shouldRememberMe),
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
});


// POST /api/auth/refresh
router.post("/refresh", async (req, res) => {
  try {
    const origin = req.get("origin");

    if (origin && origin !== process.env.CLIENT_URL) {
      return res.status(403).json({
        success: false,
        message: "Request origin not allowed",
      });
    }

    const oldRefreshToken = req.cookies?.refreshToken;

    if (!oldRefreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token required",
      });
    }

    const oldHash = hashRefreshToken(oldRefreshToken);
    const existingSession = await Session.findOne({
      refreshTokenHash: oldHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!existingSession) {
      res.clearCookie("refreshToken", getRefreshCookieOptions());

      return res.status(401).json({
        success: false,
        message: "Session expired or revoked",
      });
    }

    const rememberMe = existingSession.rememberMe === true;
    const newRefreshToken = generateRefreshToken();
    const newHash = hashRefreshToken(newRefreshToken);

    const session = await Session.findOneAndUpdate(
      {
        _id: existingSession._id,
        refreshTokenHash: oldHash,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          refreshTokenHash: newHash,
          expiresAt: getRefreshTokenExpiry(rememberMe),
          lastUsedAt: new Date(),
        },
      },
      { new: true },
    );

    if (!session) {
      res.clearCookie("refreshToken", getRefreshCookieOptions());

      return res.status(401).json({
        success: false,
        message: "Session expired or revoked",
      });
    }

    const accessToken = generateAccessToken(
      session.userId,
      session._id,
    );

    res.cookie(
      "refreshToken",
      newRefreshToken,
      getRefreshCookieOptions(rememberMe),
    );
    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: { accessToken },
    });
  } catch (error) {
    console.error("Refresh error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to refresh token",
    });
  }
});

// GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "_id name email createdAt"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Get profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile",
    });
  }
});


// GET /api/auth/sessions
router.get("/sessions", protect, async (req, res) => {
  try {
    const sessions = await Session.find({
      userId: req.user.id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    })
      .select("_id userAgent ipAddress createdAt lastUsedAt expiresAt")
      .sort({ lastUsedAt: -1 });

    const activeSessions = sessions.map((session) => ({
      id: session._id,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      createdAt: session.createdAt,
      lastUsedAt: session.lastUsedAt,
      expiresAt: session.expiresAt,
      current: session._id.toString() === req.user.sessionId,
    }));

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      data: {
        sessions: activeSessions,
      },
    });
  } catch (error) {
    console.error("Get sessions error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve sessions",
    });
  }
});

// DELETE /api/auth/sessions/:sessionId
router.delete("/sessions/:sessionId", protect, async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!/^[a-fA-F0-9]{24}$/.test(sessionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session ID",
      });
    }

    if (sessionId === req.user.sessionId) {
      return res.status(400).json({
        success: false,
        message: "Use logout to revoke your current session",
      });
    }

    const session = await Session.findOneAndUpdate(
      {
        _id: sessionId,
        userId: req.user.id,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Active session not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Session revoked successfully",
    });
  } catch (error) {
    console.error("Revoke session error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to revoke session",
    });
  }
});
// POST /api/auth/change-password
router.post("/change-password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    if (
      Buffer.byteLength(currentPassword, "utf8") > 72 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Password cannot exceed 72 bytes",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    const result = await Session.updateMany(
      {
        userId: user._id,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );

    res.clearCookie("refreshToken", getRefreshCookieOptions());
    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
      data: {
        revokedSessions: result.modifiedCount,
      },
    });
  } catch (error) {
    console.error("Change password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to change password",
    });
  }
});
// POST /api/auth/logout-others
router.post("/logout-others", protect, async (req, res) => {
  try {
    const result = await Session.updateMany(
      {
        userId: req.user.id,
        _id: { $ne: req.user.sessionId },
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Logged out from all other devices successfully",
      data: {
        revokedSessions: result.modifiedCount,
      },
    });
  } catch (error) {
    console.error("Logout other sessions error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log out from other devices",
    });
  }
});
// POST /api/auth/logout
router.post("/logout", protect, async (req, res) => {
  try {
    await Session.findByIdAndUpdate(req.user.sessionId, {
      $set: {
        revokedAt: new Date(),
      },
    });

    res.clearCookie("refreshToken", getRefreshCookieOptions());

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
});
router.post("/forgot-password", forgotPasswordLimiter, async (req, res) => {
  const genericMessage =
    "If an account with that email exists, a password reset link will be sent.";

  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const user = await User.findOne({ email });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetTokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      user.passwordResetTokenHash = resetTokenHash;
      user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
      const resetUrl =
        `${clientUrl.replace(/\/$/, "")}/reset-password/${resetToken}`;

      try {
        await sendPasswordResetEmail(user.email, resetUrl);
      } catch (emailError) {
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpires = undefined;
        await user.save();
        console.error("Password reset email error:", emailError.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  }
});
router.post("/reset-password", resetPasswordLimiter, async (req, res) => {
  try {
    const { token, password } = req.body;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset link, or password does not meet requirements",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const passwordHash = await bcrypt.hash(password, 12);
    const now = new Date();

    const user = await User.findOneAndUpdate(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpires: { $gt: now },
      },
      {
        $set: { password: passwordHash },
        $unset: {
          passwordResetTokenHash: "",
          passwordResetExpires: "",
        },
      },
      { new: true },
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset link",
      });
    }

    await Session.updateMany(
      { userId: user._id, revokedAt: null },
      { $set: { revokedAt: now } },
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
});
module.exports = router;








