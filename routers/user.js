const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middlewares.js");

//Listing CONTROLLER
const userControllers = require("../controllers/user.js");

// Signup INDEX , Post ROUTE
router
  .route("/signup")
  .get(userControllers.indexUser)
  .post(wrapAsync(userControllers.signupUser));

// Login INDEX , Post ROUTE
router
  .route("/login")
  .get(userControllers.indexLoginUser)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    wrapAsync(userControllers.loginUser)
  );

// Logout ROUTE
router.get("/logout", userControllers.logoutUser);

module.exports = router;
