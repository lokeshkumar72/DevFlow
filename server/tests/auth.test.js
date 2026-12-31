const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../server");

test("POST /api/auth/signup rejects missing fields", async () => {
  const response = await request(app)
    .post("/api/auth/signup")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/login rejects missing credentials", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/forgot-password rejects an invalid email", async () => {
  const response = await request(app)
    .post("/api/auth/forgot-password")
    .send({ email: "invalid-email" });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/reset-password rejects a malformed token", async () => {
  const response = await request(app)
    .post("/api/auth/reset-password")
    .send({ token: "invalid-token", password: "NewPassword123" });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("GET /api/auth/me rejects requests without an access token", async () => {
  const response = await request(app).get("/api/auth/me");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Authentication required");
});

test("POST /api/auth/signup rejects an invalid email", async () => {
  const response = await request(app)
    .post("/api/auth/signup")
    .send({
      name: "Test User",
      email: "invalid-email",
      password: "Password123",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/signup rejects a short password", async () => {
  const response = await request(app)
    .post("/api/auth/signup")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "short",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/signup rejects passwords exceeding 72 UTF-8 bytes", async () => {
  const response = await request(app)
    .post("/api/auth/signup")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "a".repeat(73),
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("GET /api/auth/me rejects an invalid access token", async () => {
  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", "Bearer invalid.jwt.token");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Invalid access token");
});

test("GET /api/auth/me rejects an expired access token", async () => {
  const jwt = require("jsonwebtoken");

  const token = jwt.sign(
    { userId: "507f1f77bcf86cd799439011", sessionId: "507f1f77bcf86cd799439012" },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: -1 },
  );

  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Access token expired");
});

test("POST /api/auth/reset-password rejects a short password", async () => {
  const response = await request(app)
    .post("/api/auth/reset-password")
    .send({
      token: "a".repeat(64),
      password: "short",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/signup creates a user successfully", async (t) => {
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");

  t.mock.method(User, "findOne", async () => null);
  t.mock.method(bcrypt, "hash", async () => "hashed-password");
  t.mock.method(User, "create", async (data) => ({
    _id: "507f1f77bcf86cd799439011",
    name: data.name,
    email: data.email,
  }));

  const response = await request(app)
    .post("/api/auth/signup")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "Password123",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.name, "Test User");
  assert.equal(response.body.data.email, "test@example.com");
});


test("POST /api/auth/signup rejects an existing email", async (t) => {
  const User = require("../models/User");

  t.mock.method(User, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439011",
    email: "existing@example.com",
  }));

  const response = await request(app)
    .post("/api/auth/signup")
    .send({
      name: "Test User",
      email: "existing@example.com",
      password: "Password123",
    });

  assert.equal(response.status, 409);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "An account with this email already exists",
  );
});

test("POST /api/auth/login authenticates a user successfully", async (t) => {
  const User = require("../models/User");
  const Session = require("../models/Session");
  const bcrypt = require("bcryptjs");

  const user = {
    _id: "507f1f77bcf86cd799439011",
    name: "Test User",
    email: "test@example.com",
    password: "hashed-password",
  };

  t.mock.method(User, "findOne", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => true);

  t.mock.method(Session, "create", async () => ({
    _id: "507f1f77bcf86cd799439012",
  }));

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "Password123",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.user.name, "Test User");
  assert.equal(response.body.data.user.email, "test@example.com");
  assert.ok(response.body.data.accessToken);
  assert.ok(response.headers["set-cookie"]);
  assert.ok(
    response.headers["set-cookie"].some((cookie) =>
      cookie.startsWith("refreshToken="),
    ),
  );
});

test("POST /api/auth/login rejects an incorrect password", async (t) => {
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");
  const Session = require("../models/Session");

  const user = {
    _id: "507f1f77bcf86cd799439011",
    name: "Test User",
    email: "test@example.com",
    password: "hashed-password",
  };

  t.mock.method(User, "findOne", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => false);

  const sessionMock = t.mock.method(Session, "create", async () => ({
    _id: "507f1f77bcf86cd799439012",
  }));

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "WrongPassword123",
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Invalid email or password");
  assert.equal(sessionMock.mock.callCount(), 0);
});

test("POST /api/auth/login creates a seven-day session when Remember Me is enabled", async (t) => {
  const User = require("../models/User");
  const Session = require("../models/Session");
  const bcrypt = require("bcryptjs");

  const user = {
    _id: "507f1f77bcf86cd799439011",
    name: "Test User",
    email: "test@example.com",
    password: "hashed-password",
  };

  t.mock.method(User, "findOne", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => true);

  let createdSession;

  t.mock.method(Session, "create", async (data) => {
    createdSession = data;
    return { _id: "507f1f77bcf86cd799439012" };
  });

  const beforeRequest = Date.now();

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "Password123",
      rememberMe: true,
    });

  const afterRequest = Date.now();
  const expectedDuration = 7 * 24 * 60 * 60 * 1000;

  assert.equal(response.status, 200);
  assert.equal(createdSession.rememberMe, true);

  const actualDuration = createdSession.expiresAt.getTime() - beforeRequest;

  assert.ok(actualDuration >= expectedDuration);
  assert.ok(actualDuration <= expectedDuration + (afterRequest - beforeRequest));

  assert.ok(
    response.headers["set-cookie"].some((cookie) =>
      cookie.includes("Max-Age=604800"),
    ),
  );
});

test("POST /api/auth/login creates a one-day session by default", async (t) => {
  const User = require("../models/User");
  const Session = require("../models/Session");
  const bcrypt = require("bcryptjs");

  const user = {
    _id: "507f1f77bcf86cd799439011",
    name: "Test User",
    email: "test@example.com",
    password: "hashed-password",
  };

  t.mock.method(User, "findOne", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => true);

  let createdSession;

  t.mock.method(Session, "create", async (data) => {
    createdSession = data;
    return { _id: "507f1f77bcf86cd799439012" };
  });

  const beforeRequest = Date.now();

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "Password123",
    });

  const afterRequest = Date.now();
  const expectedDuration = 24 * 60 * 60 * 1000;

  assert.equal(response.status, 200);
  assert.equal(createdSession.rememberMe, false);

  const actualDuration = createdSession.expiresAt.getTime() - beforeRequest;

  assert.ok(actualDuration >= expectedDuration);
  assert.ok(actualDuration <= expectedDuration + (afterRequest - beforeRequest));

  const refreshCookie = response.headers["set-cookie"].find((cookie) =>
    cookie.startsWith("refreshToken="),
  );

  assert.ok(refreshCookie);
  assert.ok(!refreshCookie.includes("Max-Age="));
});

test("GET /api/auth/me returns the authenticated user's profile", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");
  const User = require("../models/User");

  const userId = "507f1f77bcf86cd799439011";
  const sessionId = "507f1f77bcf86cd799439012";
  const createdAt = new Date("2026-01-01T00:00:00.000Z");

  const accessToken = jwt.sign(
    { userId, sessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: sessionId,
    userId,
    revokedAt: null,
    expiresAt: new Date(Date.now() + 60_000),
  }));

  t.mock.method(User, "findById", () => ({
    select: async () => ({
      _id: userId,
      name: "Test User",
      email: "test@example.com",
      createdAt,
    }),
  }));

  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${accessToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.user.id, userId);
  assert.equal(response.body.data.user.name, "Test User");
  assert.equal(response.body.data.user.email, "test@example.com");
  assert.equal(response.body.data.user.createdAt, createdAt.toISOString());
});

test("GET /api/auth/me rejects a valid token without an active session", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const accessToken = jwt.sign(
    {
      userId: "507f1f77bcf86cd799439011",
      sessionId: "507f1f77bcf86cd799439012",
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => null);

  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${accessToken}`);

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Session expired or revoked");
});

test("POST /api/auth/refresh rejects requests without a refresh token", async () => {
  const response = await request(app).post("/api/auth/refresh");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Refresh token required");
});

test("POST /api/auth/refresh rejects an invalid refresh token", async (t) => {
  const Session = require("../models/Session");

  t.mock.method(Session, "findOne", async () => null);

  const response = await request(app)
    .post("/api/auth/refresh")
    .set("Cookie", "refreshToken=invalid-refresh-token");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Session expired or revoked");

  assert.ok(
    response.headers["set-cookie"].some((cookie) =>
      cookie.startsWith("refreshToken=") && cookie.includes("Expires="),
    ),
  );
});

test("POST /api/auth/refresh rotates a valid refresh token successfully", async (t) => {
  const Session = require("../models/Session");
  const {
    hashRefreshToken,
  } = require("../utils/tokens");

  const oldRefreshToken = "a".repeat(128);
  const sessionId = "507f1f77bcf86cd799439012";
  const userId = "507f1f77bcf86cd799439011";

  const existingSession = {
    _id: sessionId,
    userId,
    refreshTokenHash: hashRefreshToken(oldRefreshToken),
    rememberMe: false,
  };

  let updateQuery;
  let updateData;

  t.mock.method(Session, "findOne", async () => existingSession);

  t.mock.method(Session, "findOneAndUpdate", async (query, update) => {
    updateQuery = query;
    updateData = update;

    return {
      _id: sessionId,
      userId,
    };
  });

  const response = await request(app)
    .post("/api/auth/refresh")
    .set("Cookie", `refreshToken=${oldRefreshToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "Token refreshed successfully");
  assert.ok(response.body.data.accessToken);

  assert.equal(
    updateQuery.refreshTokenHash,
    hashRefreshToken(oldRefreshToken),
  );

  assert.ok(updateData.$set.refreshTokenHash);
  assert.notEqual(
    updateData.$set.refreshTokenHash,
    hashRefreshToken(oldRefreshToken),
  );

  assert.ok(updateData.$set.expiresAt instanceof Date);
  assert.ok(updateData.$set.lastUsedAt instanceof Date);

  assert.ok(
    response.headers["set-cookie"].some((cookie) =>
      cookie.startsWith("refreshToken="),
    ),
  );

  assert.equal(response.headers["cache-control"], "no-store");
});

test("POST /api/auth/refresh preserves Remember Me during token rotation", async (t) => {
  const Session = require("../models/Session");
  const { hashRefreshToken } = require("../utils/tokens");

  const oldRefreshToken = "b".repeat(128);
  const sessionId = "507f1f77bcf86cd799439012";
  const userId = "507f1f77bcf86cd799439011";

  const existingSession = {
    _id: sessionId,
    userId,
    refreshTokenHash: hashRefreshToken(oldRefreshToken),
    rememberMe: true,
  };

  let updateData;

  t.mock.method(Session, "findOne", async () => existingSession);

  t.mock.method(Session, "findOneAndUpdate", async (_query, update) => {
    updateData = update;
    return { _id: sessionId, userId };
  });

  const beforeRequest = Date.now();

  const response = await request(app)
    .post("/api/auth/refresh")
    .set("Cookie", `refreshToken=${oldRefreshToken}`);

  const afterRequest = Date.now();
  const expectedDuration = 7 * 24 * 60 * 60 * 1000;

  assert.equal(response.status, 200);

  const actualDuration =
    updateData.$set.expiresAt.getTime() - beforeRequest;

  assert.ok(actualDuration >= expectedDuration);
  assert.ok(actualDuration <= expectedDuration + (afterRequest - beforeRequest));

  assert.ok(
    response.headers["set-cookie"].some(
      (cookie) =>
        cookie.startsWith("refreshToken=") &&
        cookie.includes("Max-Age=604800"),
    ),
  );
});

test("POST /api/auth/refresh rejects requests from an unauthorized origin", async () => {
  const response = await request(app)
    .post("/api/auth/refresh")
    .set("Origin", "https://malicious.example")
    .set("Cookie", "refreshToken=some-refresh-token");

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Request origin not allowed");
});

test("POST /api/auth/logout revokes the current session", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const sessionId = "507f1f77bcf86cd799439012";
  const userId = "507f1f77bcf86cd799439011";

  const accessToken = jwt.sign(
    { userId, sessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: sessionId,
    userId,
  }));

  let revokedSessionId;
  let revokeData;

  t.mock.method(Session, "findByIdAndUpdate", async (id, update) => {
    revokedSessionId = id;
    revokeData = update;
    return {};
  });

  const response = await request(app)
    .post("/api/auth/logout")
    .set("Authorization", `Bearer ${accessToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "Logged out successfully");

  assert.equal(revokedSessionId, sessionId);
  assert.ok(revokeData.$set.revokedAt instanceof Date);

  assert.equal(response.headers["cache-control"], "no-store");

  assert.ok(
    response.headers["set-cookie"].some(
      (cookie) =>
        cookie.startsWith("refreshToken=") &&
        cookie.includes("Expires="),
    ),
  );
});

test("GET /api/auth/sessions returns active sessions and identifies the current device", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");
  t.mock.method(Session, "findOne", async () => ({ _id: "507f1f77bcf86cd799439012" }));

  const userId = "507f1f77bcf86cd799439011";
  const currentSessionId = "507f1f77bcf86cd799439012";
  const otherSessionId = "507f1f77bcf86cd799439013";

  const accessToken = jwt.sign(
    { userId, sessionId: currentSessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  const sessions = [
    {
      _id: currentSessionId,
      userAgent: "Current browser",
      ipAddress: "127.0.0.1",
      createdAt: new Date(),
      lastUsedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
    },
    {
      _id: otherSessionId,
      userAgent: "Other browser",
      ipAddress: "192.168.1.10",
      createdAt: new Date(),
      lastUsedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
    },
  ];

  let sessionQuery;

  t.mock.method(Session, "find", (query) => {
    sessionQuery = query;

    return {
      select() {
        return {
          sort: async () => sessions,
        };
      },
    };
  });

  const response = await request(app)
    .get("/api/auth/sessions")
    .set("Authorization", `Bearer ${accessToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.sessions.length, 2);

  assert.equal(response.body.data.sessions[0].current, true);
  assert.equal(response.body.data.sessions[1].current, false);

  assert.equal(response.body.data.sessions[0].userAgent, "Current browser");
  assert.equal(response.body.data.sessions[1].userAgent, "Other browser");

  assert.equal(sessionQuery.userId, userId);
  assert.equal(sessionQuery.revokedAt, null);

  assert.equal(response.headers["cache-control"], "no-store");
});

test("DELETE /api/auth/sessions/:sessionId revokes another active session", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const userId = "507f1f77bcf86cd799439011";
  const currentSessionId = "507f1f77bcf86cd799439012";
  const otherSessionId = "507f1f77bcf86cd799439013";

  const accessToken = jwt.sign(
    { userId, sessionId: currentSessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  let updateQuery;
  let updateData;

  t.mock.method(Session, "findOne", async () => ({
    _id: currentSessionId,
  }));

  t.mock.method(Session, "findOneAndUpdate", async (query, update) => {
    updateQuery = query;
    updateData = update;
    return { _id: otherSessionId };
  });

  const response = await request(app)
    .delete(`/api/auth/sessions/${otherSessionId}`)
    .set("Authorization", `Bearer ${accessToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "Session revoked successfully");

  assert.equal(updateQuery._id, otherSessionId);
  assert.equal(updateQuery.userId, userId);
  assert.equal(updateQuery.revokedAt, null);
  assert.ok(updateData.$set.revokedAt instanceof Date);
});

test("DELETE /api/auth/sessions/:sessionId prevents revoking the current session", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const userId = "507f1f77bcf86cd799439011";
  const currentSessionId = "507f1f77bcf86cd799439012";

  const accessToken = jwt.sign(
    { userId, sessionId: currentSessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: currentSessionId,
  }));

  const updateMock = t.mock.method(
    Session,
    "findOneAndUpdate",
    async () => {
      throw new Error("Current session must not be updated");
    },
  );

  const response = await request(app)
    .delete(`/api/auth/sessions/${currentSessionId}`)
    .set("Authorization", `Bearer ${accessToken}`);

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Use logout to revoke your current session");
  assert.equal(updateMock.mock.callCount(), 0);
});

test("POST /api/auth/logout-others revokes other active sessions but preserves the current session", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const userId = "507f1f77bcf86cd799439011";
  const currentSessionId = "507f1f77bcf86cd799439012";

  const accessToken = jwt.sign(
    { userId, sessionId: currentSessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  let updateQuery;
  let updateData;

  t.mock.method(Session, "findOne", async () => ({
    _id: currentSessionId,
  }));

  t.mock.method(Session, "updateMany", async (query, update) => {
    updateQuery = query;
    updateData = update;
    return { modifiedCount: 2 };
  });

  const response = await request(app)
    .post("/api/auth/logout-others")
    .set("Authorization", `Bearer ${accessToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.revokedSessions, 2);

  assert.equal(updateQuery.userId, userId);
  assert.deepEqual(updateQuery._id, { $ne: currentSessionId });
  assert.equal(updateQuery.revokedAt, null);
  assert.ok(updateQuery.expiresAt.$gt instanceof Date);
  assert.ok(updateData.$set.revokedAt instanceof Date);

  assert.equal(response.headers["cache-control"], "no-store");
});

test("POST /api/auth/change-password rejects missing password fields", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const accessToken = jwt.sign(
    {
      userId: "507f1f77bcf86cd799439011",
      sessionId: "507f1f77bcf86cd799439012",
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439012",
  }));

  const response = await request(app)
    .post("/api/auth/change-password")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({});

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Current password and new password are required",
  );
});

test("POST /api/auth/change-password rejects a new password shorter than 8 characters", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const accessToken = jwt.sign(
    {
      userId: "507f1f77bcf86cd799439011",
      sessionId: "507f1f77bcf86cd799439012",
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439012",
  }));

  const response = await request(app)
    .post("/api/auth/change-password")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      currentPassword: "CurrentPass123",
      newPassword: "short",
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "New password must be at least 8 characters long",
  );
});

test("POST /api/auth/change-password rejects reusing the current password", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const accessToken = jwt.sign(
    {
      userId: "507f1f77bcf86cd799439011",
      sessionId: "507f1f77bcf86cd799439012",
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439012",
  }));

  const response = await request(app)
    .post("/api/auth/change-password")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      currentPassword: "SamePassword123",
      newPassword: "SamePassword123",
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "New password must be different from current password",
  );
});

test("POST /api/auth/change-password rejects passwords exceeding 72 UTF-8 bytes", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");

  const accessToken = jwt.sign(
    {
      userId: "507f1f77bcf86cd799439011",
      sessionId: "507f1f77bcf86cd799439012",
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439012",
  }));

  const response = await request(app)
    .post("/api/auth/change-password")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      currentPassword: "CurrentPassword123",
      newPassword: "a".repeat(73),
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Password cannot exceed 72 bytes");
});

test("POST /api/auth/change-password rejects an incorrect current password", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");

  const userId = "507f1f77bcf86cd799439011";
  const currentSessionId = "507f1f77bcf86cd799439012";

  const accessToken = jwt.sign(
    { userId, sessionId: currentSessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: currentSessionId,
  }));

  const user = {
    _id: userId,
    password: "hashed-current-password",
    save: async () => {},
  };

  t.mock.method(User, "findById", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => false);

  const response = await request(app)
    .post("/api/auth/change-password")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      currentPassword: "WrongPassword123",
      newPassword: "NewPassword123",
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.message, "Current password is incorrect");
});

test("POST /api/auth/change-password updates the password and revokes all sessions", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");

  const userId = "507f1f77bcf86cd799439011";
  const currentSessionId = "507f1f77bcf86cd799439012";

  const accessToken = jwt.sign(
    { userId, sessionId: currentSessionId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: currentSessionId,
  }));

  let saved = false;
  let updateQuery;
  let updateData;

  const user = {
    _id: userId,
    password: "hashed-current-password",
    save: async function () {
      saved = true;
    },
  };

  t.mock.method(User, "findById", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => true);
  t.mock.method(bcrypt, "hash", async () => "hashed-new-password");

  t.mock.method(Session, "updateMany", async (query, update) => {
    updateQuery = query;
    updateData = update;
    return { modifiedCount: 3 };
  });

  const response = await request(app)
    .post("/api/auth/change-password")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      currentPassword: "CurrentPassword123",
      newPassword: "NewPassword123",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.revokedSessions, 3);
  assert.equal(user.password, "hashed-new-password");
  assert.equal(saved, true);

  assert.equal(updateQuery.userId, userId);
  assert.equal(updateQuery.revokedAt, null);
  assert.ok(updateData.$set.revokedAt instanceof Date);

  assert.ok(response.headers["set-cookie"].some((cookie) =>
    cookie.startsWith("refreshToken=;"),
  ));
  assert.equal(response.headers["cache-control"], "no-store");
});

test("POST /api/auth/change-password returns 404 when the user does not exist", async (t) => {
  const jwt = require("jsonwebtoken");
  const Session = require("../models/Session");
  const User = require("../models/User");

  const accessToken = jwt.sign(
    {
      userId: "507f1f77bcf86cd799439011",
      sessionId: "507f1f77bcf86cd799439012",
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" },
  );

  t.mock.method(Session, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439012",
  }));

  t.mock.method(User, "findById", () => ({
    select: async () => null,
  }));

  const response = await request(app)
    .post("/api/auth/change-password")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      currentPassword: "CurrentPassword123",
      newPassword: "NewPassword123",
    });

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "User not found");
});

test("POST /api/auth/reset-password updates the password and revokes active sessions", async (t) => {
  const crypto = require("crypto");
  const Session = require("../models/Session");
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");

  const resetToken = "a".repeat(64);
  const expectedHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  let updateQuery;
  let updateData;
  let sessionQuery;
  let sessionUpdate;

  t.mock.method(bcrypt, "hash", async () => "hashed-new-password");

  t.mock.method(User, "findOneAndUpdate", async (query, update) => {
    updateQuery = query;
    updateData = update;
    return { _id: "507f1f77bcf86cd799439011" };
  });

  t.mock.method(Session, "updateMany", async (query, update) => {
    sessionQuery = query;
    sessionUpdate = update;
    return { modifiedCount: 2 };
  });

  const response = await request(app)
    .post("/api/auth/reset-password")
    .send({
      token: resetToken,
      password: "NewPassword123",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(updateQuery.passwordResetTokenHash, expectedHash);
  assert.ok(updateQuery.passwordResetExpires.$gt instanceof Date);
  assert.equal(updateData.$set.password, "hashed-new-password");
  assert.ok("passwordResetTokenHash" in updateData.$unset);
  assert.ok("passwordResetExpires" in updateData.$unset);
  assert.equal(sessionQuery.userId, "507f1f77bcf86cd799439011");
  assert.equal(sessionQuery.revokedAt, null);
  assert.ok(sessionUpdate.$set.revokedAt instanceof Date);
  assert.equal(response.headers["cache-control"], "no-store");
});

test("POST /api/auth/reset-password rejects an expired or unknown reset token", async (t) => {
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");

  t.mock.method(bcrypt, "hash", async () => "hashed-new-password");

  t.mock.method(User, "findOneAndUpdate", async () => null);

  const response = await request(app)
    .post("/api/auth/reset-password")
    .send({
      token: "b".repeat(64),
      password: "NewPassword123",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid or expired reset link");
});

test("POST /api/auth/forgot-password returns a generic response for an unknown email", async (t) => {
  const User = require("../models/User");

  let receivedQuery;

  t.mock.method(User, "findOne", async (query) => {
    receivedQuery = query;
    return null;
  });

  const response = await request(app)
    .post("/api/auth/forgot-password")
    .send({ email: "unknown@example.com" });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(
    response.body.message,
    "If an account with that email exists, a password reset link will be sent.",
  );
  assert.equal(receivedQuery.email, "unknown@example.com");
});
