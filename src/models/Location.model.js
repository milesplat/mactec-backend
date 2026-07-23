import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["country", "state", "town"],
      required: true,
    },

    level: {
      type: Number,
      required: true,
      min: 0,
    },

    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      default: null,
    },

    countryCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    fullPath: {
      type: [String],
      required: true,
      default: [],
    },

    searchable: {
      type: Boolean,
      default: true,
    },

    geoNameId: {
      type: Number,
      index: true,
    },

    admin1Code: {
        type: String,
    },

    admin2Code: {
        type: String,
    },

    latitude: {
        type: Number,
    },

    longitude: {
        type: Number,
    },

    population: {
        type: Number,
        default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

locationSchema.index({ name: 1 });
locationSchema.index({ slug: 1 });
locationSchema.index({ parent: 1 });
locationSchema.index({ type: 1 });

const Location = mongoose.model("Location", locationSchema);

export default Location;