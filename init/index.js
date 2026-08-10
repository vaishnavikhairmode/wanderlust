const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const MONGO_URI = process.env.MONGO_URI || process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => initDB())
  .catch((err) => {
    console.error(err.message);
  });

async function main() {
  await mongoose.connect(MONGO_URI);
}

const initDB = async () => {
  await Listing.deleteMany({});

  let sampleOwner = await User.findOne({});

  if (!sampleOwner) {
    sampleOwner = await User.create({
      email: "admin@gmail.com",
      username: "admin",
    });
  }

  const updatedData = initData.data.map((obj) => ({
    ...obj,
    owner: sampleOwner._id,
  }));

  await Listing.insertMany(updatedData);
  mongoose.connection.close();
};