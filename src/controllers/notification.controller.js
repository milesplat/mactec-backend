import Notification from "../models/Notification.model.js";

export const getNotifications = async (req, res) => {
    try {
        const loggedInUserId = req.user.id;

        const notifications = await Notification.Find({
            recipient: loggedInUserId,
        })
        .sort({ createdAt: -1 })
        .populate("sender", "name profilePicture")
        .populate("post", "text media")
        .populate("comment", "text")

        res.status(200).json({
            message: "Notifications fetched successfully",

            notifications,
        })
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch notifications",
        });
    }
};

export const markNotificationsAsRead = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;

    const updatedNotifications = await Notification.updateMany(

        {
            recipient: loggedInUserId,

            isRead: false,
        },

        {
            isRead: true,
        }
    );

    res.status(200).json({
      message: "Notifications marked as read",

      updatedNotifications,
    })
  } catch (error) {
    console.error(error);

    res.status(500).json({

      message:
        "Failed to update notifications",

    })
  }
}