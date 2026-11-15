const mongoose = require("mongoose");
const { Schema } = mongoose;

const bookingSchema = new Schema({
  listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
  guest: { type: Schema.Types.ObjectId, ref: "User", required: true },
  host: { type: Schema.Types.ObjectId, ref: "User", required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1, max: 20 },
  nightlyPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["Pending", "Confirmed", "Rejected", "Cancelled"],
    default: "Pending",
  },
  paymentStatus: {
    type: String,
    enum: ["Not required", "Pending", "Paid", "Failed", "Refunded"],
    default: "Not required",
  },
}, { timestamps: true });

// Helps the availability query find overlapping reservations efficiently.
bookingSchema.index({ listing: 1, status: 1, checkIn: 1, checkOut: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
