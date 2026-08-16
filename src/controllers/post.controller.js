import Post from "../models/Post.model.js";
import User from "../models/User.model.js";
import { createNotification } from "../utils/notification.helper.js";
import fs from "fs/promises";
import cloudinary from "../config/cloudinary.js";

// export const createPost = async (req, res) => {
//   try {
//     const { text, location:locationData, postType } = req.body;

//     const location = typeof locationData === "string"
//     ? JSON.parse(locationData)
//     : locationData;

//     // logged-in user from jwt
//     const userId = req.user.id;

//     // Uploaded files
//     const media = req.files
//       ? req.files.map(
//           (file) => ({
//             url: file.path,

//             publicId: file.filename,

//             type:
//               file.mimetype.startsWith(
//                 "video"
//               )
//                 ? "video"
//                 : "image",
//           })
//         )
//       : [];

//     if (!text && media.length === 0) {
//           return res.status(400).json({
//           message: "Post cannot be empty"
//         });
//     }  

//     //create post
//     const newPost = await Post.create({
//       user: userId,
//       text,
//       media,
//       location,
//       postType,
//     });

//     const populatedPost = await Post.findById(newPost._id)
//       .populate(
//         "user",
//         "name username profilePicture bio"
//       );

//     res.status(201).json({
//         message: "Post created successfully",
//         post: populatedPost,
//       });
//   } catch (error) {
//      console.error(error);
//      res.status(500).json({ message: "Failed to create Post" });
//   }
// };

export const createPost = async (req, res) => {
  try {
    const {
      text,
      location: locationData,
      postType,
      media: mediaData,
    } = req.body;

    // Parse location
    const location =
      typeof locationData === "string"
        ? JSON.parse(locationData)
        : locationData;

    // Logged-in user
    const userId = req.user.id;

    /*
     * -----------------------------------------
     * MEDIA
     * -----------------------------------------
     *
     * Direct Cloudinary uploads arrive through
     * req.body.media.
     *
     * The old Multer upload path still remains
     * supported through req.files.
     */

    let media = [];

    // New direct Cloudinary upload
    if (mediaData) {
      media =
        typeof mediaData === "string"
          ? JSON.parse(mediaData)
          : mediaData;
    }

    // Fallback for old multipart uploads
    if (
      (!media || media.length === 0) &&
      req.files?.length
    ) {
      media = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
        type: file.mimetype.startsWith("video/")
          ? "video"
          : "image",
      }));
    }

    // Make sure media is always an array
    if (!Array.isArray(media)) {
      media = [];
    }

    /*
     * -----------------------------------------
     * VALIDATION
     * -----------------------------------------
     */

    if (!text?.trim() && media.length === 0) {
      return res.status(400).json({
        message: "Post cannot be empty",
      });
    }

    if (!location?.countryCode) {
      return res.status(400).json({
        message: "Post location is required.",
      });
    }

    /*
     * -----------------------------------------
     * CREATE POST
     * -----------------------------------------
     */

    const newPost = await Post.create({
      user: userId,

      text:
        text?.trim() || undefined,

      media,

      location,

      postType:
        postType || "general",
    });

    /*
     * -----------------------------------------
     * POPULATE USER
     * -----------------------------------------
     *
     * This allows the newly-created post to
     * immediately appear correctly in the feed.
     */

    const populatedPost =
      await Post.findById(newPost._id)
        .populate(
          "user",
          "name username profilePicture bio"
        )
        .lean();

    return res.status(201).json({
      message: "Post created successfully",
      post: populatedPost,
    });

  } catch (error) {

    console.error(
      "CREATE POST ERROR:",
      error
    );

    return res.status(500).json({
      message: "Failed to create Post",
    });
  }
};

export const getMediaUploadSignature = async (req, res) => {
  try {
    const timestamp = Math.round(Date.now() / 1000);
    const folder = "mactec";

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
      },
      process.env.CLOUDINARY_API_SECRET
    );

    res.json({
      signature,
      timestamp,
      folder,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    });
  } catch (error) {
    console.error("Cloudinary signature error:", error);

    res.status(500).json({
      message: "Failed to prepare media upload",
    });
  }
};

export const getPosts = async (req, res) => {
  try {
    //get query values from URL
    const { location, postType, page = 1, limit = 10 } = req.query;

    //create filter object
    const filter = {};

    //filter by location if provided
    if(location) {
      filter.location = location;
    }

    //priority 2 logged-in user's default location
    else if(req.user?.location) {
      filter.location = req.user.location;
    }

    //filter by post type if provided
    if (postType) {
      filter.postType = postType;
    }

    //pagination calculations
    const skip = (page - 1) * limit;

    //fetch post
    const posts = await Post.find(filter)
     .sort({

          isSponsored: -1,

          sponsoredLevel: -1,

          priorityScore: -1,

          createdAt: -1,

     })
    .skip(skip)
    .limit(Number(limit))
    .populate("user", "name email role location");

    //total posts count
    const totalPosts = await Post.countDocuments(filter);

    res.status(200).json({
      message: "Post fetched successfull",

      currentPage: Number(page),

      totalPages: Math.ceil(totalPosts / limit),

      posts,
    })
  } catch (error) {
     console.error(error);
     res.status(500).json({ message: "Failed get post" });
  }
};

export const toggleLike = async (req, res) => {
  try {

    // Post ID from URL
    const { postId } = req.params;

    // Logged-in user ID
    const userId = req.user.id;

    // Find post
    const post = await Post.findById(postId);

    // Post not found
    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Check if user already liked post
    const likesArray = post.likes || [];

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId
    );

    // Unlike
    if (alreadyLiked) {

      post.likes = post.likes.filter(
        (id) => id.toString() !== userId
      );

    }

    // Like
    else {

      post.likes.push(userId);

      await createNotification({
        
        recipient: post.user,

        sender: userId,

        type: "like",

        post: post._id,
      });

    }

    // Save updated post
    await post.save();

    res.status(200).json({
      message: alreadyLiked
        ? "Post unliked"
        : "Post liked",

      likesCount: post.likes.length,

      likes: post.likes,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to toggle like",
    });

  }
};

export const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const userPosts = await Post.find({user: userId})
    .sort({ createdAt: -1 })
    .populate("user", "name profilePicture role");

    res.status(200).json({
      message: "Post fetched successfully",
      posts: userPosts,
    })
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch user posts",
    });
  }
};

export const toggleSavePost = async (req, res) => {
  try {
    const { postId } = req.params;

    const loggedInUserId = req.user.id;

    const user = await User.findById(loggedInUserId);

    //check is user exists
    if(!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

     // Check if already saved
    const alreadySaved =
    user.savedPosts.includes(postId);

    // Unsave post
    if (alreadySaved) {

      user.savedPosts =
        user.savedPosts.filter(
          (id) => id.toString() !== postId
        );

    }

    // Save post
    else {

      user.savedPosts.push(postId);

    }

     // Save updated user
    await user.save();

    res.status(200).json({
      message: alreadySaved
        ? "Post removed from saved"
        : "Post saved successfully",

      savedPostsCount:
        user.savedPosts.length,

      savedPosts: user.savedPosts,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to save post",
    });
  }
};

export const getSavedPosts = async (req, res) => {
  try {

    const userId = req.user.id;

    const user = await User.findById(userId)
      .populate({
        path: "savedPosts",
        options: {
          sort: { createdAt: -1 }
        },
        populate: {
          path: "user",
          select: "name profilePicture role location"
        }
      });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "Saved posts fetched successfully",
      posts: user.savedPosts,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to fetch saved posts",
    });

  }
};

export const searchPosts = async (req, res) => {

  try {

    const { query, location, page = 1, limit = 10, rentalDetails, } = req.query;

    const searchFilter = {

      text: {

        $regex: query,

        $options: "i",

      },

    };

    if (rentalCategory) {

      searchFilter[
        "rentalDetails.rentalCategory"
      ] = rentalCategory;

    }

    // Optional location filter
    if (location) {

      searchFilter.location = {

        $regex: location,

        $options: "i",

      };

    }

    const posts = await Post.find(searchFilter)

      .sort({

        isSponsored: -1,

        sponsoredLevel: -1,

        priorityScore: -1,

        createdAt: -1,

      })

      .skip((page - 1) * limit)

      .limit(Number(limit))

      .populate(
        "user",
        "name profilePicture location"
      );

    const totalPosts =
      await Post.countDocuments(
        searchFilter
      );

    res.status(200).json({

      message:
        "Posts fetched successfully",

      currentPage:
        Number(page),

      totalPages:
        Math.ceil(
          totalPosts / limit
        ),

      totalPosts,

      posts,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      message:
        "Failed to search posts",

    });

  }

};

export const getSinglePost = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId)
      .populate(
        "user",
        "name role location profilePicture"
      );

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    res.status(200).json({
      message: "Post fetched successfully",
      post,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch post",
    });
  }
};

export const editPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { text, location, postType, removedMedia, newMedia } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to edit this post",
      });
    }

    if (removedMedia) {
      const mediaToRemove = Array.isArray(removedMedia)
        ? removedMedia
        : [removedMedia];

      post.media = post.media.filter(
        (media) =>
          !mediaToRemove.includes(media.publicId)
      );
    }

    // update text fields
    post.text = text || post.text;
    post.location = location || post.location;
    post.postType = postType || post.postType;
console.log("MEDIA BEFORE EDIT:", post.media);
    let uploadedMedia = [];

if (newMedia) {

  uploadedMedia =
    typeof newMedia === "string"
      ? JSON.parse(newMedia)
      : newMedia;

}


console.log("UPLOADED MEDIA:", uploadedMedia);
     post.media = [
  ...post.media.filter(
    (media) =>
      media.url &&
      !media.url.startsWith("blob:")
  ),
  ...uploadedMedia,
];

    console.log("FINAL POST MEDIA:", post.media);

    await post.save();
    const updatedPost = await Post.findById(post._id);

console.log(updatedPost.media);

console.log("Post saved successfully");

    res.status(200).json({
      message: "Post updated successfully",
      post,
    });

  } catch (error) {
    console.error("EDIT POST ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

export const deletePost = async (req, res) => {

  try {

    const { postId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    await Comment.deleteMany({
      post: postId,
    });

    await Post.findByIdAndDelete(postId);

    res.status(200).json({
      message: "Post deleted successfully",
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to delete post",
    });

  }
};