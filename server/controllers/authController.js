const crypto = require("crypto");
const PasswordReset = require("../models/PasswordReset");
const sendEmail = require("../utils/sendEmail");

const User = require("../models/User");
const jwt = require("jsonwebtoken");



const generateToken = (id, role) => {
  return jwt.sign(
    {
      id,
      role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    }
  );
};

// =====================================
// Register
// =====================================

exports.register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      role,
    } = req.body;

    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const user = await User.create({
      fullName,
      email,
      password,
      phone,
      role,
    });

    res.status(201).json({
      success: true,
      message: "Admin Created Successfully",
      user,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

// =====================================
// Login
// =====================================

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid Email or Password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account Disabled",
      });
    }

    if (
      user.lockUntil &&
      user.lockUntil > Date.now()
    ) {
      return res.status(423).json({
        message:
          "Account Locked. Try again later.",
      });
    }

    const isMatch =
      await user.matchPassword(password);

    if (!isMatch) {
      user.failedAttempts += 1;

      if (user.failedAttempts >= 5) {
        user.lockUntil =
          Date.now() + 15 * 60 * 1000;
      }

      await user.save();

      return res.status(401).json({
        message: "Invalid Email or Password",
      });
    }

    user.failedAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();

    const token = generateToken(
      user._id,
      user.role
    );

    user.refreshToken = token;

    await user.save();

    res.json({
      success: true,

      token,

      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profileImage:
          user.profileImage,
        lastLogin:
          user.lastLogin,
      },
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};


// =====================================
// Password Reset Helpers
// =====================================

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_CODES_PER_WINDOW = 5;
const MIN_PASSWORD_LENGTH = 6;

const INVALID_CODE = "Invalid or expired OTP.";

// Anything but a string is rejected so query operators never reach MongoDB
const readEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const hashCode = (email, code) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(`password-reset:${email}:${code}`)
    .digest("hex");

const sendResetCode = async (email) => {
  const user = await User.findOne({ email, isActive: true });
  if (!user) return;

  const now = new Date();

  await PasswordReset.updateOne(
    { email },
    { $setOnInsert: { windowStart: now, sentCount: 0, lastSentAt: new Date(0) } },
    { upsert: true }
  );

  await PasswordReset.updateOne(
    { email, windowStart: { $lte: new Date(now - SEND_WINDOW_MS) } },
    { $set: { windowStart: now, sentCount: 0 } }
  );

  const code = crypto.randomInt(100000, 1000000).toString();

  // Matches only when a new code is allowed, so parallel requests send one
  const allowed = await PasswordReset.findOneAndUpdate(
    {
      email,
      sentCount: { $lt: MAX_CODES_PER_WINDOW },
      lastSentAt: { $lte: new Date(now - RESEND_COOLDOWN_MS) },
    },
    {
      $set: {
        codeHash: hashCode(email, code),
        expiresAt: new Date(now.getTime() + CODE_TTL_MS),
        attempts: 0,
        lastSentAt: now,
      },
      $inc: { sentCount: 1 },
    }
  );

  if (!allowed) return;

  await sendEmail(
    email,
    "UBKE Password Reset OTP",
    `
      <div style="font-family:Arial;padding:20px">
          <h2>UBKE Admin Portal</h2>

          <p>Your OTP for password reset is:</p>

          <h1 style="letter-spacing:5px;color:#D4AF37">
              ${code}
          </h1>

          <p>
              This OTP will expire in
              <strong>10 minutes</strong>.
          </p>

          <p>
              If you didn't request this,
              simply ignore this email.
          </p>
      </div>
      `
  );
};

// Every check uses up an attempt before comparing, so parallel guesses cannot
// exceed the limit. Returns the matching record or null.
const checkResetCode = async (body) => {
  const email = readEmail(body?.email);
  const code = typeof body?.otp === "string" ? body.otp.trim() : "";

  if (!email || !/^\d{6}$/.test(code)) return null;

  const record = await PasswordReset.findOneAndUpdate(
    {
      email,
      codeHash: { $type: "string" },
      expiresAt: { $gt: new Date() },
      attempts: { $lt: MAX_ATTEMPTS },
    },
    { $inc: { attempts: 1 } }
  );

  if (!record) return null;

  const matches = crypto.timingSafeEqual(
    Buffer.from(record.codeHash, "hex"),
    Buffer.from(hashCode(email, code), "hex")
  );

  return matches ? record : null;
};

const resetFailed = (res, err) => {
  console.error("Password reset error:", err);

  res.status(500).json({
    message: "Something went wrong. Please try again.",
  });
};

// =====================================
// Forgot Password
// =====================================

exports.forgotPassword = (req, res) => {
  const email = readEmail(req.body?.email);

  if (!email) {
    return res.status(400).json({
      message: "Please enter your email.",
    });
  }

  // Respond before looking the account up, so neither the answer nor its
  // timing shows whether the email is registered
  res.json({
    success: true,
    message: "If an account exists for this email, an OTP has been sent.",
  });

  sendResetCode(email).catch((err) =>
    console.error("Failed to send password reset OTP:", err)
  );
};

// =====================================
// Verify OTP
// =====================================

exports.verifyOtp = async (req, res) => {
  try {
    if (!(await checkResetCode(req.body))) {
      return res.status(400).json({
        message: INVALID_CODE,
      });
    }

    res.json({
      success: true,
      message: "OTP Verified Successfully",
    });
  } catch (err) {
    resetFailed(res, err);
  }
};

// =====================================
// Reset Password
// =====================================

exports.resetPassword = async (req, res) => {
  try {
    const newPassword = req.body?.newPassword;

    if (
      typeof newPassword !== "string" ||
      newPassword.length < MIN_PASSWORD_LENGTH
    ) {
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      });
    }

    const record = await checkResetCode(req.body);

    // Clearing the hash claims the code, so it can only be used once
    const claimed =
      record &&
      (await PasswordReset.findOneAndUpdate(
        { _id: record._id, codeHash: record.codeHash },
        { $set: { codeHash: null } }
      ));

    const user =
      claimed &&
      (await User.findOne({ email: record.email, isActive: true }));

    if (!user) {
      return res.status(400).json({
        message: INVALID_CODE,
      });
    }

    user.password = newPassword;

    await user.save();

    res.json({
      success: true,
      message: "Password Updated Successfully",
    });
  } catch (err) {
    resetFailed(res, err);
  }
};
