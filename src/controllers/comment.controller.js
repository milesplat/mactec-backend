import Comment from "../models/Comment.model.js";
import Post from "../models/Post.model.js";
import { createNotification } from "../utils/notification.helper.js";

export const createComment = async (req, res) => {
  try {
    const { text, media, parentComment } = req.body;
    const { postId } = req.params;
    const userId = req.user.id;

    const newComment = await Comment.create({
      user: userId,
      post: postId,
      text,
      media,
      parentComment,
    });

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (parentComment) {
      const parent = await Comment.findById(parentComment);

      if (parent) {
        await createNotification({
          recipient: parent.user,
          sender: userId,
          type: "reply",
          post: post._id,
          comment: newComment._id,
        });
      }
    } else {
      await createNotification({
        recipient: post.user,
        sender: userId,
        type: "comment",
        post: post._id,
        comment: newComment._id,
      });
    }

    await newComment.populate(
      "user",
      "name profilePicture location"
    );

    await Post.findByIdAndUpdate(
      postId,
      {
        $inc: { commentsCount: 1 },
      }
    );

    res.status(200).json({
      message: "Comment Created Successfully",
      comment: newComment,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create comment",
    });
  }
};

export const getComments = async (req, res) => {
    try {
        const { postId } = req.params;

        const comments = await Comment.find({
            post: postId,
            parentComment: null,
        })
        .sort({ createdAt: -1 })
        .populate("user", "name role location profilePicture");

        res.status(200).json({
            message: "Comments fetched successfully",
            comments,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch comment" });
    }
};

export const getReplies = async (req, res) => {
    try {
        const { commentId } = req.params;

        const replies = await Comment.find({
            parentComment: commentId,
        })
        .sort({ createdAt: -1 })
        .populate("user", "name role location profilePicture");

         console.log("COMMENT ID:", commentId);
    console.log("REPLIES FOUND:", replies.length);
    console.log(replies);


        res.status(200).json({
            message: "Replies fetched successfully",
            replies,
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch replies" });
    }
};

export const toggleCommentLike = async (req, res) => {
    try {
        const { commentId } = req.params;

        const userId = req.user.id;

        const comment = await Comment.findById(commentId);

        if(!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        const alreadyLiked = comment.likes.includes(userId);

        //Unlike
        if(alreadyLiked) {
            comment.likes = comment.likes.filter(
                (id) => id.toString() !== userId
            );
        }

        //like
        else{
            comment.likes.push(userId)
        }

        await comment.save();

        res.status(200).json({
            message: alreadyLiked ? "Comment unliked" : "Comment liked",

            likesCount: comment.likes.length,

            likes: comment.likes,
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to toggle comment likes" });
    }
};

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);


    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

     if (comment.user.toString() !== req.user.id) {
        return res.status(403).json({
            message: "Unauthorized",
      });
    }

    // delete replies first
    const repliesCount =
  await Comment.countDocuments({
    parentComment: commentId,
  });

await Comment.deleteMany({
  parentComment: commentId,
});

    // delete comment itself
    await Comment.findByIdAndDelete(commentId);

    // decrease comment count
    await Post.findByIdAndUpdate(
  comment.post,
  {
    $inc: {
      commentsCount: -(1 + repliesCount),
    },
  }
);

    res.status(200).json({
          deletedCount: 1 + repliesCount,
      message: "Comment deleted successfully",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete comment",
    });
  }
};