import User from "../models/User.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const registerUser = async (req, res) => {
    try {
        const {name, email, password} = req.body;;

        if (!name || !email || !password) {
            return res.status(400).json({
             message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email });

        if(existingUser){
            return res.status(400).json({
                message: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: "User created successfully",
            user: {
                 id: newUser._id,
                 name: newUser.name,
                 email: newUser.email,
                 role: newUser.role
            }
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

export const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body;
        const user = await User.findOne({ email });

        if(!user){
            return res.status(400).json({
                message: "Invalid credentials"
            })
        };

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            return res.status(400).json({
                message: "Invalid credentials"
            });
        };

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET, {expiresIn: "7d"}
        )

        // send response
        res.status(200).json({
            token,
            user:{
                id: user._id,
                 name: user.name,
                 email: user.email,
                 role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error"});
    }
};

export const getMyProfile = async (req, res) => {
    try {
        const loggedInUser = req.user.id;

        const user = await User.findById(loggedInUser).select("-password");

        if(!user) {
            return res.status(404).json({
                message: "User not found"
            });
        };

        res.status(200).json({
            message: "Profile fetched successfully",
            user,
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch profile" });
    }
};

export const updateProfile = async (req,res) => {
   try {
     const loggedInUser = req.user.id;

     const { name, bio, location, profilePicture} = req.body;

     const user = await User.findById(loggedInUser);

     if(!user) {
        return res.status(404).json({ message: "User not found" })
     }

     //updated fields
     if (name) user.name = name;

     if (bio) user.bio = bio;

     if (location) user.location = location;

     if (profilePicture) {
       user.profilePicture = profilePicture;
     }

     await user.save();

     // Remove password from response
     const userResponse = user.toObject();

     delete userResponse.password;

     res.status(200).json({
        message: "Profile Updated successfully",
        user: user("-password")
     })
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to update profile" });
   }
};

export const toggleFollow = async (req, res) => {
  try {
     const { userId } = req.params;

     const currentLoggedInUser = req.user.id;

     //prevent self-follow
     if( userId === currentLoggedInUser) {
        return res.status(404).json({
            message: "Cannot follow yuorself"
        })
     }

     const currentUser = await User.findById(currentLoggedInUser);

     const targetUser = await User.findById(userId);

      // Check if target user exists
     if (!targetUser) {
        return res.status(404).json({
        message: "User not found",
       });
     }

       // Check if already following
      const alreadyFollowing =
      currentUser.following.includes(userId);

       // Unfollow
     if (alreadyFollowing) {

      currentUser.following =
        currentUser.following.filter(
          (id) => id.toString() !== userId
        );

      targetUser.followers =
        targetUser.followers.filter(
          (id) =>
            id.toString() !== currentLoggedInUser
        );

     }

      // Follow
     else {

       currentUser.following.push(userId);

       targetUser.followers.push(
        currentLoggedInUser
       );

     }

      // Save both users
     await currentUser.save();

     await targetUser.save();

     res.status(200).json({
       message: alreadyFollowing
        ? "User unfollowed"
        : "User followed",

       followingCount:
        currentUser.following.length,

       followersCount:
        targetUser.followers.length,
     });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to toggle follow",
    });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const {userId} = req.params;

    const user = await User.findById(userId)
    .select("-password")
    .populate("followers", "name profilePicture role")
    .populate("following", "name profilePicture role");

    if(!user){
        return res.status(404).json({
            message: "User not found"
        })
    }

    res.status(200).json({
        message: "User profile fetched successfull",
        user,
    })
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch user profile",
    });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { query, location } = req.query;

    const searchFilter = {

      name: {
        $regex: query,
        $options: "i",
      },

    };

    // Optional location filter
    if (location) {

      searchFilter.location = {

        $regex: location,

        $options: "i",
      };

    }

    const users =
      await User.find(searchFilter)

      .select("-password")

      .limit(20);

    res.status(200).json({

      message:
        "Users fetched successfully",

      users,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      message:
        "Failed to search users",

    });

  }

};