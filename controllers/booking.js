const Booking = require("../models/booking");
const Listing = require("../models/listing");

const blockingStatuses = ["Pending", "Confirmed"];

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

exports.create = async (req, res) => {
  const { listingId } = req.params;
  const listing = await Listing.findById(listingId);
  if (!listing) {
    req.flash("error", "This property is no longer available.");
    return res.redirect("/listings");
  }
  if (listing.owner && listing.owner.equals(req.user._id)) {
    req.flash("error", "You cannot book your own property.");
    return res.redirect(`/listings/${listingId}`);
  }

  const checkIn = parseDate(req.body.checkIn);
  const checkOut = parseDate(req.body.checkOut);
  const guests = Number(req.body.guests);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (!checkIn || !checkOut || checkIn < today || checkOut <= checkIn) {
    req.flash("error", "Choose valid future check-in and check-out dates.");
    return res.redirect(`/listings/${listingId}`);
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
    req.flash("error", "Guest count must be between 1 and 20.");
    return res.redirect(`/listings/${listingId}`);
  }

  const conflict = await Booking.exists({
    listing: listing._id,
    status: { $in: blockingStatuses },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });
  if (conflict) {
    req.flash("error", "Those dates are already requested or booked. Please choose different dates.");
    return res.redirect(`/listings/${listingId}`);
  }

  const nights = Math.round((checkOut - checkIn) / 86400000);
  const booking = new Booking({
    listing: listing._id,
    guest: req.user._id,
    host: listing.owner,
    checkIn,
    checkOut,
    guests,
    nightlyPrice: listing.price,
    totalPrice: listing.price * nights,
  });
  await booking.save();
  req.flash("success", "Booking request sent! You can track it in My Bookings.");
  res.redirect("/bookings/mine");
};

exports.myBookings = async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate("listing")
    .populate("host", "username")
    .sort({ createdAt: -1 });
  res.render("bookings/mine", { bookings });
};

exports.hostBookings = async (req, res) => {
  const bookings = await Booking.find({ host: req.user._id })
    .populate("listing")
    .populate("guest", "username email")
    .sort({ createdAt: -1 });
  res.render("bookings/host", { bookings });
};

exports.updateStatus = async (req, res) => {
  const { bookingId } = req.params;
  const { status } = req.body;
  if (!["Confirmed", "Rejected"].includes(status)) {
    req.flash("error", "Invalid booking action.");
    return res.redirect("/bookings/host");
  }
  const booking = await Booking.findOne({ _id: bookingId, host: req.user._id, status: "Pending" });
  if (!booking) {
    req.flash("error", "This pending booking could not be found.");
    return res.redirect("/bookings/host");
  }
  if (status === "Confirmed") {
    const conflict = await Booking.exists({
      _id: { $ne: booking._id },
      listing: booking.listing,
      status: "Confirmed",
      checkIn: { $lt: booking.checkOut },
      checkOut: { $gt: booking.checkIn },
    });
    if (conflict) {
      req.flash("error", "Another booking is already confirmed for these dates. This request was not confirmed.");
      return res.redirect("/bookings/host");
    }
  }
  booking.status = status;
  await booking.save();
  req.flash("success", `Booking ${status.toLowerCase()}.`);
  res.redirect("/bookings/host");
};

exports.cancel = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.bookingId, guest: req.user._id });
  if (!booking || !["Pending", "Confirmed"].includes(booking.status)) {
    req.flash("error", "This booking cannot be cancelled.");
    return res.redirect("/bookings/mine");
  }
  booking.status = "Cancelled";
  await booking.save();
  req.flash("success", "Booking cancelled.");
  res.redirect("/bookings/mine");
};
