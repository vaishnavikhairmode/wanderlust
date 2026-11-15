const User = require("../models/user.js");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const MIN_PASSWORD_LENGTH = 8;

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function getDuplicateKey(error) {
  if (!error || error.code !== 11000) return null;

  const keyPattern = error.keyPattern || {};
  const keyValue = error.keyValue || {};
  const message = error.message || "";

  if (keyPattern.email || Object.prototype.hasOwnProperty.call(keyValue, "email") || message.includes("email")) {
    return "email";
  }
  if (keyPattern.username || Object.prototype.hasOwnProperty.call(keyValue, "username") || message.includes("username")) {
    return "username";
  }

  return "unknown";
}

// 1. Render Signup Form
module.exports.renderSignupForm = (req, res) => {
  res.render("users/signup.ejs");
};

// 2. Process Signup Logic
module.exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
      req.flash("error", "Password must contain at least 8 characters.");
      return res.redirect("/signup");
    }

    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      req.flash("error", "Please enter a valid email address.");
      return res.redirect("/signup");
    }

    const existingEmail = await User.findByNormalizedEmail(normalizedEmail);
    if (existingEmail) {
      req.flash("error", "That email address is already registered.");
      return res.redirect("/signup");
    }

    const newUser = new User({ email: normalizedEmail, username });
    const registeredUser = await User.register(newUser, password);

    // Automatically log in user after successful signup
    req.login(registeredUser, (err) => {
      if (err) {
        console.error("Account created, but automatic login failed.", err);
        req.flash("error", "Your account was created, but we couldn't log you in. Please log in.");
        return res.redirect("/login");
      }
      req.flash("success", "Welcome to Wanderlust!");
      res.redirect("/listings");
    });
  } catch (e) {
    const duplicateKey = getDuplicateKey(e);
    if (e.name === "UserExistsError" || duplicateKey === "username") {
      req.flash("error", "That username is already taken. Please choose another.");
    } else if (duplicateKey === "email") {
      req.flash("error", "That email address is already registered.");
    } else if (duplicateKey === "unknown") {
      req.flash("error", "An account with those details already exists.");
    } else {
      console.error("Signup failed.", e);
      req.flash("error", "We couldn't create your account right now. Please try again.");
    }
    res.redirect("/signup");
  }
};

// 3. Render Login Form
module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

// 4. Process Login Logic
module.exports.login = async (req, res) => {
  req.flash("success", "Welcome back to Wanderlust!");
  // Redirect to original page user tried to visit, or fallback to /listings
  const redirectUrl = res.locals.redirectUrl || "/listings";
  res.redirect(redirectUrl);
};

// 5. Process Logout Logic
module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "You are logged out!");
    res.redirect("/listings");
  });
};

// 6. Render Forgot Password Form
module.exports.renderForgotPassword = (req, res) => {
  res.render("users/forgot.ejs");
};

// 7. Send Password Reset Email
module.exports.forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    const user = email ? await User.findByNormalizedEmail(email) : null;

    // Use a generic response to avoid revealing whether an email is registered.
    const successMessage =
      "If an account exists with that email, a password reset link has been sent.";

    if (!user) {
      req.flash("success", successMessage);
      return res.redirect("/login");
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token in MongoDB
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const resetLink =
      `${req.protocol}://${req.get("host")}/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: `"Wanderlust" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Wanderlust - Password Reset",
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested to reset your Wanderlust password.</p>
        <p>Click the link below to create a new password:</p>
        <a href="${resetLink}">Reset My Password</a>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, ignore this email.</p>
      `,
    });

    req.flash("success", successMessage);
    res.redirect("/login");
  } catch (err) {
    console.error("Password reset request failed.", err);
    req.flash("error", "We couldn't process your password reset request right now. Please try again later.");
    res.redirect("/forgot-password");
  }
};

// 8. Render Reset Password Form
module.exports.renderResetPassword = async (req, res) => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      req.flash("error", "Password reset link is invalid or expired.");
      return res.redirect("/forgot-password");
    }

    res.render("users/reset.ejs", { token: req.params.token });
  } catch (err) {
    console.error("Reset link verification failed.", err);
    req.flash("error", "We couldn't verify that reset link. Please request a new one.");
    res.redirect("/forgot-password");
  }
};

// 9. Save New Password
module.exports.resetPassword = async (req, res) => {
  try {
    const { password, confirmPassword } = req.body;

    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      req.flash("error", "Password reset link is invalid or expired.");
      return res.redirect("/forgot-password");
    }

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
      req.flash("error", "Password must contain at least 8 characters.");
      return res.redirect(`/reset-password/${req.params.token}`);
    }

    if (password !== confirmPassword) {
      req.flash("error", "Passwords do not match.");
      return res.redirect(`/reset-password/${req.params.token}`);
    }

    await new Promise((resolve, reject) => {
      user.setPassword(password, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    req.flash("success", "Password changed successfully. Please log in.");
    res.redirect("/login");
  } catch (err) {
    console.error("Password reset failed.", err);
    req.flash("error", "We couldn't update your password. Please request a new reset link.");
    res.redirect("/forgot-password");
  }
};
