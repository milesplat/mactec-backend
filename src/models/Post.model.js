import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    text:{
        type: String,
        required: true
    },

   media: [

   {
    url: {
      type: String,
    },

    type: {

      type: String,

      enum: [
        "image",
        "video",
      ],

      },
    },

   ],

    location:{
        type: String
    },

    postType:{
        type: String,
        enum: ["business", "service", "event"],
        default: "business",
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
    }
}, { timestamps: true });

postSchema.index({ location: 1 });

postSchema.index({ postType: 1 });

postSchema.index({ createdAt: -1 });

postSchema.index({ user: 1 });

const Post = mongoose.model("Post", postSchema);

export default Post;