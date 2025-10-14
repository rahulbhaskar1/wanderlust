const User = require("../models/user");

// Signup INDEX ROUTE
module.exports.indexUser = (req, res) => {
  res.render("users/signup.ejs");
};

// Signup Post ROUTE
module.exports.signupUser = async (req, res, next) => {
  try {
    let { email, username, password } = req.body;
    let newUser = new User({ email, username });
    let registerUser = await User.register(newUser, password);
    req.login(registerUser, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", "Register Successful!");
      res.redirect("/listings");
    });
  } catch (error) {
    req.flash("error", error.message);
    res.redirect("/signup");
  }
};

// Login INDEX ROUTE
module.exports.indexLoginUser = (req, res) => {
  res.render("users/login");
};

// Login Post ROUTE
module.exports.loginUser = async (req, res) => {
  req.flash("success", "User Login Successful");
  let redirectUrl = res.locals.redirectUrl || "/listings";
  res.redirect(redirectUrl);
};

// Logout ROUTE
module.exports.logoutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "you are logged out!");
    res.redirect("/listings");
  });
};
