if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const MongoStore = require("connect-mongo");
const port = 8080;
const path = require("path");
const methodOverride = require("method-override");
const ejs_mate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const listingRouter = require("./routers/listing.js");
const reviewsRouter = require("./routers/review.js");
const userRouter = require("./routers/user.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const localStrategy = require("passport-local");
const User = require("./models/user.js");

// App Middlewares
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, "/public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejs_mate);

// Mongoose local connect URL of DB
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

// Mongoose Cloud connect URL of DB
const dburl =
  "mongodb+srv://rahul786:HoLeOSyIRvo48rlL@cluster0.sfsffew.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

main()
  .then((res) => {
    console.log("connected to DB");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(dburl);
}

// MongoDB Session
let store = MongoStore.create({
  mongoUrl: dburl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", () => {
  console.log("ERROR in MONGO SESSION STORE", err);
});

// Session Options
let sessionOpt = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
};

// Set Session
app.use(session(sessionOpt));
app.use(flash());

// Passport Middlewares
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Demo User
// app.get("/demouser", async (req, res) => {
//   let fakeUser = new User({
//     email: "demo@gamil.com",
//     username: "demo-user",
//   });
//   let registerUser = await User.register(fakeUser, "demo123");
//   res.send(registerUser);
// });

// Store Session
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// app.get("/", (req, res) => {
//   res.send("ok");
// });

// ROUTERS
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);

// ERROR Middlewares
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
  let { statuCode = 500, message = "Something went wrong!" } = err;
  res.status(statuCode).render("error.ejs", { message });
});

app.listen(port, () => {
  console.log("server is listening to port 8080");
});
