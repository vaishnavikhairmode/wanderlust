const express = require("express");
const router = express.Router();
const passport = require("passport");

const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/user.js"); // 👈 Import controller

// SIGNUP ROUTES
router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(wrapAsync(userController.signup));

// LOGIN ROUTES
router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login
  );

// LOGOUT ROUTE
router.get("/logout", userController.logout);
// FORGOT PASSWORD ROUTES
router
  .route("/forgot-password")
  .get(userController.renderForgotPassword)
  .post(wrapAsync(userController.forgotPassword));

// RESET PASSWORD ROUTES
router
  .route("/reset-password/:token")
  .get(wrapAsync(userController.renderResetPassword))
  .post(wrapAsync(userController.resetPassword));

router.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  console.error("Authentication route failed.", err);
  req.flash("error", "We couldn't complete your request right now. Please try again.");

  if (req.path === "/signup") return res.redirect("/signup");
  if (req.path === "/reset-password" || req.path.startsWith("/reset-password/")) {
    return res.redirect("/forgot-password");
  }
  if (req.path === "/forgot-password") return res.redirect("/forgot-password");
  return res.redirect("/login");
});

module.exports = router;