import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    
    text:{
        type: String,
    },

   media: [

   {
    url: {
      type: String,
    },

     publicId: {
      type: String,
    },

    type: {
      type: String,
      enum: [ "image", "video", ],
      },
    },

    ],

    location:{
        name: {
            type: String,
            required: true,
        },

        countryCode:{
            type:String,
            required:true
        },

        stateCode:{
            type:String,
            default:null
        }
   },

    postType:{
        type: String,
        enum: ["general", "business", "service", "event", "rental"],
        default: "general",
    },

    likes:{
       type: [
          {
             type: mongoose.Schema.Types.ObjectId,
             ref: "User",
          },
        ],
        default: [],
    },

    commentsCount:{
        type: Number,
        default: 0
    },

    rentalDetails: {

        rentalCategory: {
            type: String,
        },

        price: {
            type: Number,
        },

        durationType: {

            type: String,

            enum: [
            "hourly",
            "daily",
            "weekly",
            "monthly",
            "yearly",
            ],

        },

        availabilityStatus: {

            type: String,

            enum: [
            "available",
            "unavailable",
            ],

            default: "available",
        },

        contactPhone: {
            type: String,
        },

        address: {
            type: String,
        },
 },

 isSponsored: {
    type: Boolean,
    default: false,
 },

 sponsoredLevel: {
  type: Number,
  default: 0,
},

 priorityScore: {
    type: Number,
    default: 0,
 },

 viewsCount: {
    type: Number,
    default: 0,
 },

 sponsoredUntil: {
   type: Date,
 },
}, { timestamps: true });

postSchema.index({
    "location.countryCode": 1,
    createdAt: -1
});


postSchema.index({
    "location.countryCode": 1,
    "location.stateCode": 1,
    createdAt: -1
});

postSchema.index({ postType: 1 });

postSchema.index({ createdAt: -1 });

postSchema.index({ user: 1 });

const Post = mongoose.model("Post", postSchema);

export default Post;