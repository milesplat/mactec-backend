import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },

    text: {
      type: String,
      default: "",
    },

    media: {
      type: [String],
      default: [],
    },

    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },

    likes: {
      type: [
       {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
       },
      ],
      default: [],
    },

  },{ timestamps: true });

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;