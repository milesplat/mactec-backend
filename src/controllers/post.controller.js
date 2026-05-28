import Post from "../models/Post.model.js";
import User from "../models/User.model.js";
import { createNotification } from "../utils/notification.helper.js";

export const createPost = async (req, res) => {
  try {
    const { text, location, postType, rentalDetails } = req.body;

    // logged-in user from jwt
    const userId = req.user.id;

    // Uploaded files
    const media = req.files
      ? req.files.map(
          (file) => ({
            url: file.path,

            type:
              file.mimetype.startsWith(
                "video"
              )
                ? "video"
                : "image",
          })
        )
      : [];

    if (!text && media.length === 0) {
          return res.status(400).json({
          message: "Post cannot be empty"
        });
    }  

    //create post
    const newPost = await Post.create({
      user: userId,
      text,
      media,
      location,
      postType,
      rentalDetails,
    });

    res.status(201).json( {message: "Post created successfully", post: newPost } )
  } catch (error) {
     console.error(error);
     res.status(500).json({ message: "Failed to create Post" });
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