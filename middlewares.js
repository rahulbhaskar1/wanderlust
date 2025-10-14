const { listingSchema, reviewSchema } = require("./schema.js");
const Listing = require("./models/listing");
const ExpressError = require("./utils/ExpressError");
const Review = require("./models/review.js");

// LoggedIn Middlewares
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "you must be logged in to create listing!");
    return res.redirect("/login");
  }
  next();
};

// LoggedIn Post ROUTE Middlewares
module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

// Validate Listing Middlewares
module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(500, errMsg);
  } else {
    next();
  }
};

// Listing Middlewares
module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listening = await Listing.findById(id);
  if (!listening.owner._id.equals(req.user._id)) {
    req.flash("error", "You are not the owner of this listening");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

// Validate Review
module.exports.validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(500, errMsg);
  } else {
    next();
  }
};

// Review Middlewares
module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review.author.equals(req.user._id)) {
    req.flash("error", "You are not the author of this review");
    return res.redirect(`/listings/${id}`);
  }
  next();
};
