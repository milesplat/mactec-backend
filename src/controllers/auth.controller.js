import User from "../models/User.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";
import { createNotification } from "../utils/notification.helper.js";

export const registerUser = async (req, res) => {
  try {
    const { firstName, otherName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      firstName,
      otherName: otherName || "",
      lastName,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(201).json({
      message: "User created successfully",
      token,
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        otherName: newUser.otherName,
        lastName: newUser.lastName,
        email: newUser.email,
        role: newUser.role,
        isProfileComplete: newUser.isProfileComplete,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // send response
    res.status(200).json({
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        otherName: user.otherName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isProfileComplete: user.isProfileComplete,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMyProfile = async (req, res) => {
  try {
    const loggedInUser = req.user.id;

    const user = await User.findById(loggedInUser).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      user,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const loggedInUser = req.user.id;

    const { location, profilePicture, dateOfBirth, gender, bio } = req.body;

    const user = await User.findById(loggedInUser);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Update location
    if (location) {
      user.location = location;
    }

    // Update profile picture
    if (profilePicture !== undefined) {
      user.profilePicture = profilePicture;
    }

    // Update date of birth
    if (dateOfBirth !== undefined) {
      user.dateOfBirth = dateOfBirth;
    }

    // Update gender
    if (gender !== undefined) {
      user.gender = gender;
    }

    // Update bio
    if (bio !== undefined) {
      user.bio = bio;
    }

    await user.save();

    const userResponse = user.toObject();

    delete userResponse.password;

    res.status(200).json({
      message: "Profile updated successfully",
      user: userResponse,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update profile",
    });
  }
};

export const toggleFollow = async (req, res) => {
  try {
    const { userId } = req.params;

    const currentLoggedInUser = req.user.id;

    //prevent self-follow
    if (userId === currentLoggedInUser) {
      return res.status(404).json({
        message: "Cannot follow yuorself",
      });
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
    const alreadyFollowing = currentUser.following.includes(userId);

    // Unfollow
    if (alreadyFollowing) {
      currentUser.following = currentUser.following.filter(
        (id) => id.toString() !== userId,
      );

      targetUser.followers = targetUser.followers.filter(
        (id) => id.toString() !== currentLoggedInUser,
      );
    }

    // Follow
    else {
      currentUser.following.push(userId);

      targetUser.followers.push(currentLoggedInUser);

      await createNotification({
        recipient: userId,
        sender: currentLoggedInUser,
        type: "follow",
      });
    }

    // Save both users
    await currentUser.save();

    await targetUser.save();

    res.status(200).json({
      message: alreadyFollowing ? "User unfollowed" : "User followed",

      followingCount: currentUser.following.length,

      followersCount: targetUser.followers.length,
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
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select("-password")
      .populate("followers", "firstName otherName lastName profilePicture role")
      .populate(
        "following",
        "firstName otherName lastName profilePicture role",
      );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User profile fetched successfull",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch user profile",
    });
  }
};

export const getSuggestedAccounts = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id).select(
      "location following",
    );

    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const locationName = currentUser.location?.name?.trim();

    if (!locationName) {
      return res.status(200).json({ users: [] });
    }

    const users = await User.find({
      _id: {
        $ne: currentUser._id,
        $nin: currentUser.following,
      },
      "location.name": {
        $regex: `^${locationName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
      role: "user",
      isBanned: false,
    })
      .select("firstName otherName lastName profilePicture")
      .limit(100)
      .lean();

    return res.status(200).json({ users });
  } catch (error) {
    console.error("Get suggested accounts error:", error);
    return res.status(500).json({
      message: "Failed to get suggested accounts",
    });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { query = "", countryCode, stateCode } = req.query;

    const searchFilter = {
      $or: [
        {
          firstName: {
            $regex: query,
            $options: "i",
          },
        },
        {
          otherName: {
            $regex: query,
            $options: "i",
          },
        },
        {
          lastName: {
            $regex: query,
            $options: "i",
          },
        },
      ],
    };

    // Location filter
    if (countryCode) {
      searchFilter["location.countryCode"] = countryCode;
    }

    if (stateCode) {
      searchFilter["location.stateCode"] = stateCode;
    }

    const users = await User.find(searchFilter).select("-password").limit(20);

    res.status(200).json({
      message: "Users fetched successfully",
      users,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to search users",
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;

    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    //check old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Old password is incorrect",
      });
    }

    //hash password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    await user.save();

    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to change password",
    });
  }
};

export const changeEmail = async (req, res) => {
  try {
    const userId = req.user.id;

    const { newEmail, password } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Password is incorrect" });
    }

    user.email = newEmail;

    await user.save();

    res.status(200).json({ message: "Email updated successsfully" });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update email",
    });
  }
};

export const updateProfileName = async (req, res) => {
  try {
    const userId = req.user.id;

    const { firstName, otherName, lastName } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.firstName = firstName;
    user.otherName = otherName || "";
    user.lastName = lastName;

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update name",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetToken = resetToken;
    user.resetTokenExpire = Date.now() + 10 * 60 * 1000; //10 min

    await user.save();

    const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    await sendEmail({
      to: user.email,

      subject: "Reset Your Mactec Password",

      html: `

        <h2>Password Reset</h2>

        <p>
          Click the link below to reset
          your password:
        </p>

        <a href="${resetLink}">
          Reset Password
        </a>

        <p>
          This link expires in 10 minutes.
        </p>

      `,
    });

    res.status(200).json({
      message: "Password reset email sent",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Forgot password failed",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired token",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    user.resetToken = undefined;
    user.resetTokenExpire = undefined;

    await user.save();

    res.status(200).json({
      message: "Password reset successful",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Reset password failed",
    });
  }
};

export const completeProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const { gender, dateOfBirth, location, profilePicture } = req.body;

    if (!gender || !dateOfBirth || !location || !location.countryCode) {
      return res.status(400).json({
        message: "Gender, date of birth and country are required",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.gender = gender;
    user.dateOfBirth = dateOfBirth;
    user.location = {
      name: location.name,
      countryCode: location.countryCode,
      stateCode: location.stateCode || null,
    };

    if (profilePicture) {
      user.profilePicture = profilePicture;
    }

    user.isProfileComplete = true;

    await user.save();

    res.status(200).json({
      message: "Profile completed successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to complete profile",
    });
  }
};
