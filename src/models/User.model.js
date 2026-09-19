import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
        type: String,
        required: true,
        trim: true,
    },

    otherName: {
        type: String,
        default: "",
        trim: true,
    },

    lastName: {
        type: String,
        required: true,
        trim: true,
        },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "business", "moderator", "admin"],
      default: "user",
    },

    profilePicture: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
      maxlength: 160,
      trim: true,
    },

    location: {
      name: {
        type: String,
        default: "",
      },

      countryCode: {
        type: String,
        default: "",
      },

      stateCode: {
        type: String,
        default: null,
      },
    },

    gender: {
      type: String,
      enum: ["male", "female"],
      default: null,
    },

    dateOfBirth: {
      type: Date,
    },

    isProfileComplete: {
      type: Boolean,
      default: false,
    },

    followers: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },

    following: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },

    savedPosts: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Post",
        },
      ],
      default: [],
    },
    resetToken: String,

    resetTokenExpire: Date,

    isBanned: {
      type: Boolean,
      default: false,
    },

    banExpiresAt: {
      type: Date,
    },

    banReason: {
      type: String,
    },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

export default User;
