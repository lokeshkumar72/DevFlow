const { test } = require("node:test");
const assert = require("node:assert/strict");
const nodemailer = require("nodemailer");
const { sendPasswordResetEmail } = require("../utils/email");

test("sendPasswordResetEmail sends the expected password reset email", async (t) => {
  const originalEnv = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_SECURE: process.env.SMTP_SECURE,
    EMAIL_FROM: process.env.EMAIL_FROM,
  };

  t.after(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  process.env.SMTP_HOST = "smtp.example.com";
  process.env.SMTP_PORT = "465";
  process.env.SMTP_USER = "sender@example.com";
  process.env.SMTP_PASS = "test-password";
  process.env.SMTP_SECURE = "true";
  process.env.EMAIL_FROM = "DevFlow <sender@example.com>";

  let transportOptions;
  let emailOptions;

  t.mock.method(nodemailer, "createTransport", (options) => {
    transportOptions = options;

    return {
      sendMail: async (options) => {
        emailOptions = options;
        return { messageId: "test-message-id" };
      },
    };
  });

  const resetUrl = "http://localhost:5173/reset-password/test-token";

  await sendPasswordResetEmail("user@example.com", resetUrl);

  assert.equal(transportOptions.host, "smtp.example.com");
  assert.equal(transportOptions.port, 465);
  assert.equal(transportOptions.secure, true);
  assert.equal(transportOptions.auth.user, "sender@example.com");
  assert.equal(transportOptions.auth.pass, "test-password");

  assert.equal(emailOptions.from, "DevFlow <sender@example.com>");
  assert.equal(emailOptions.to, "user@example.com");
  assert.equal(emailOptions.subject, "Reset your DevFlow password");
  assert.ok(emailOptions.text.includes(resetUrl));
  assert.ok(emailOptions.html.includes(resetUrl));
  assert.ok(emailOptions.text.includes("15 minutes"));
  assert.ok(emailOptions.html.includes("15 minutes"));
});

test("sendPasswordResetEmail rejects when SMTP credentials are missing", async (t) => {
  const originalUser = process.env.SMTP_USER;
  const originalPass = process.env.SMTP_PASS;

  t.after(() => {
    if (originalUser === undefined) {
      delete process.env.SMTP_USER;
    } else {
      process.env.SMTP_USER = originalUser;
    }

    if (originalPass === undefined) {
      delete process.env.SMTP_PASS;
    } else {
      process.env.SMTP_PASS = originalPass;
    }
  });

  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;

  await assert.rejects(
    sendPasswordResetEmail("user@example.com", "https://example.com/reset"),
    {
      message: "SMTP credentials are not configured",
    },
  );
});
