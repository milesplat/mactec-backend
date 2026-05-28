import User from "../models/User.model.js";

export const promoteModerator = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId);

        if(!user) {
            return res.status(404).json({ message: "User not found" });
        };

        user.role = "moderator";

        await user.save();

        res.status(200).json({
            message: "User promoted to moderator",

            user,
        })
    } catch (error) {
        console.error(error);

        res.status(500).json({ message: "Failed to promote moderator" });
    }
};


export const removeModerator = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId);

        if(!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.role = "user";

        await user.save();

        res.status(200).json({
            message: "Moderator removed successfully",

            user,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({ message: "Failed to remove moderator" });
    }
};

export const banUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const { durationInDays, banReason, } = req.body;

    const user = await User.findById( userId );

    if (!user) {
      return res.status(404).json({ message: "User not found", }); }

    // Ban user
    user.isBanned = true;

    // Save reason
    user.banReason = banReason || null;

    // Temporary ban
    if (durationInDays) {

      const expiresDate =
        new Date();

      expiresDate.setDate(
        expiresDate.getDate() +
        Number(durationInDays)
      );

      user.banExpiresAt =
        expiresDate;

    }

    // Permanent ban
    else {
      user.banExpiresAt =
        null;
    }

    await user.save();

    res.status(200).json({

      message:
        durationInDays
          ? `User banned for ${durationInDays} days`
          : "User permanently banned",

      user,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({ message: "Failed to ban user", });
  }

};

export const unbanUser = async (req, res) => {
  try {

    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message:  "User not found" });
    }

    user.isBanned = false;

    await user.save();

    res.status(200).json({
      message:
        "User unbanned successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({ message: "Failed to unban user",  });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found", });
    }

    await User.findByIdAndDelete( userId );

    res.status(200).json({
      message: "User deleted successfully", });
  } catch (error) {
    console.error(error);

    res.status(500).json({ message: "Failed to delete user", });
  }

};