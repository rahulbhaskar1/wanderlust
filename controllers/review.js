const Listing = require("../models/listing");
const Review = require("../models/review");

// Review POST ROUTE
module.exports.createReview = async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  let reviews = new Review(req.body.review);
  reviews.author = req.user._id;
  listing.review.push(reviews);
  await reviews.save();
  await listing.save();
  req.flash("success", "New Review Add!");
  res.redirect(`/listings/${listing._id}`);
};

// Review DELETE ROUTE
module.exports.deleteReview = async (req, res) => {
  let { id, reviewId } = req.params;
  await Review.findByIdAndDelete(reviewId);
  await Listing.findByIdAndUpdate(id, { $pull: { review: reviewId } });
  req.flash("success", "Review Deleted!");
  res.redirect(`/listings/${id}`);
};
