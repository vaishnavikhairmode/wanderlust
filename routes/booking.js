const express = require("express");
const router = express.Router();
const { isLoggedIn } = require("../middleware");
const wrapAsync = require("../utils/wrapAsync");
const bookingController = require("../controllers/booking");

router.post("/listings/:listingId", isLoggedIn, wrapAsync(bookingController.create));
router.get("/mine", isLoggedIn, wrapAsync(bookingController.myBookings));
router.get("/host", isLoggedIn, wrapAsync(bookingController.hostBookings));
router.patch("/:bookingId/status", isLoggedIn, wrapAsync(bookingController.updateStatus));
router.patch("/:bookingId/cancel", isLoggedIn, wrapAsync(bookingController.cancel));

module.exports = router;
