const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const User = require("./models/user.js");
const listingRouter = require("./routes/listing.js");
const reviews = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const bookingRouter = require("./routes/booking.js");
const ExpressError = require("./utils/ExpressError.js");

const app = express();

// When running behind a proxy (like Render), trust the first proxy
// so that secure cookies are set correctly when using HTTPS.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

app.use(express.static(path.join(__dirname, "public")));

const MONGO_URI = process.env.MONGO_URI || process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderlust";

const sessionOptions = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use("/", userRouter);
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviews);
app.use("/bookings", bookingRouter);

app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode >= 500
      ? "Something went wrong. Please try again later."
      : err.message || "Something went wrong";

  if (statusCode >= 500) {
    console.error("Unhandled application error.", err);
  }

  res.status(statusCode).render("error.ejs", { message, statusCode });
});

const PORT = process.env.PORT || 8080;

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    await User.ensureEmailUniqueIndex();
    app.listen(PORT);
  } catch (err) {
    if (err.code === "DUPLICATE_EMAILS_FOUND") {
      console.error(err.message);
      err.duplicateEmailGroups.forEach((group) => {
        const users = group.users
          .map((user) => `${user.email} (user ID: ${user.userId})`)
          .join(", ");
        console.error(`Duplicate email "${group.email}": ${users}`);
      });
    } else {
      console.error("Application startup failed.", err);
    }

    try {
      await mongoose.disconnect();
    } catch (disconnectError) {
      console.error("Failed to disconnect from MongoDB after startup failure.", disconnectError);
    }
    process.exitCode = 1;
  }
}

startServer();