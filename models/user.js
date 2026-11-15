
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const emailCollation = { locale: "en", strength: 2 };

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },

  resetPasswordToken: {
    type: String,
    default: null,
  },

  resetPasswordExpires: {
    type: Date,
    default: null,
  },
});

userSchema.plugin(passportLocalMongoose);

userSchema.statics.findByNormalizedEmail = function (email) {
  return this.findOne({
    $expr: {
      $eq: [
        {
          $trim: {
            input: {
              $convert: {
                input: "$email",
                to: "string",
                onError: "",
                onNull: "",
              },
            },
          },
        },
        email,
      ],
    },
  }).collation(emailCollation);
};

userSchema.statics.ensureEmailUniqueIndex = async function () {
  const duplicateGroups = await this.aggregate([
    { $match: { email: { $type: "string" } } },
    {
      $project: {
        email: 1,
        normalizedEmail: { $trim: { input: "$email" } },
      },
    },
    {
      $group: {
        _id: "$normalizedEmail",
        count: { $sum: 1 },
        users: { $push: { userId: "$_id", email: "$email" } },
      },
    },
    { $match: { count: { $gt: 1 } } },
    { $project: { _id: 0, email: "$_id", users: 1 } },
  ]).collation(emailCollation);

  if (duplicateGroups.length > 0) {
    const error = new Error(
      "Duplicate email addresses must be resolved before the unique email index can be created."
    );
    error.code = "DUPLICATE_EMAILS_FOUND";
    error.duplicateEmailGroups = duplicateGroups;
    throw error;
  }

  return this.collection.createIndex(
    { email: 1 },
    {
      name: "email_unique_ci",
      unique: true,
      collation: emailCollation,
      partialFilterExpression: { email: { $type: "string" } },
    }
  );
};

module.exports = mongoose.model("User", userSchema);
