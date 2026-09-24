import Notification from "../models/Notification.model.js";

export const getNotifications = async (req, res) => {
    try {
        const loggedInUserId = req.user.id;

        const notifications = await Notification.find({
            recipient: loggedInUserId,
        })
        .sort({ createdAt: -1 })
        .populate("sender",  "firstName otherName lastName profilePicture")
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
      result: updatedNotifications,
    })
  } catch (error) {
    console.error(error);

    res.status(500).json({

      message:
        "Failed to update notifications",

    })
  }
}

export const markNotificationAsRead = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;
    const { notificationId } = req.params;

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        recipient: loggedInUserId,
      },
      {
        isRead: true,
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.status(200).json({
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to mark notification as read",
    });
  }
};

export const getUnreadNotificationCount = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;

    const unreadCount = await Notification.countDocuments({
      recipient: loggedInUserId,
      isRead: false,
    });

    res.status(200).json({
      unreadCount,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Failed to fetch unread notification count',
    });
  }
};