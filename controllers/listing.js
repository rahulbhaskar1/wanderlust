const Listing = require("../models/listing");
const maptilerClient = require("@maptiler/client");
maptilerClient.config.apiKey = process.env.MAP_TOKEN;

// INDEX ROUTE
module.exports.indexListing = async (req, res) => {
  let allListings = await Listing.find();
  res.render("listings/index.ejs", { allListings });
};
//New ROUTE
module.exports.newListing = (req, res) => {
  res.render("listings/new.ejs");
};

// Create ROUTE
module.exports.createListing = async (req, res, next) => {
  const location = req.body.listing.location;
  const result = await maptilerClient.geocoding.forward(location, {
    limit: 1,
  });

  let url = req.file.path;
  let filename = req.file.filename;
  let newListing = new Listing(req.body.listing);

  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  newListing.geometry = result.features[0].geometry;

  let saveListing = await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

// Show ROUTE
module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id)
    .populate({
      path: "review",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
};

// Edit ROUTE
module.exports.editListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  let originalImgeUrl = listing.image.url;
  originalImgeUrl = originalImgeUrl.replace("/upload", "/upload/h_200,w_250");
  res.render("listings/edit.ejs", { listing, originalImgeUrl });
};

// Update ROUTE
module.exports.updateListing = async (req, res) => {
  const location = req.body.listing.location;
  const result = await maptilerClient.geocoding.forward(location, {
    limit: 1,
  });
  let { id } = req.params;
  let updateListing = await Listing.findByIdAndUpdate(id, {
    ...req.body.listing,
  });
  if (typeof req.file != "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    updateListing.image = { url, filename };
    updateListing.geometry = result.features[0].geometry;
    await updateListing.save();
  }
  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

// Delete ROUTE
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  let deleteListing = await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted");
  res.redirect(`/listings`);
};
