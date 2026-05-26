import Comment from "../models/Comment.model.js";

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

     res.status(200).json({
        message: "Comment Created Successfully",
        comment: newComment,
     })
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to create comment" });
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
        .populate("user", "name role location");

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
        .sort({ createAt: -1 })
        .populate("user", "name role location");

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
}