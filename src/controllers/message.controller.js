import Conversation from "../models/Conversation.model.js";
import Message from "../models/Message.model.js";

export const sendMessage = async (req, res) => {
  console.log(
    "[MESSAGE API TEST] sendMessage started:",
    new Date().toISOString(),
  );

  try {
    const sender = req.user.id;
    const { receiverId } = req.params;
    const { text, media } = req.body;

    // Prevent empty messages
    if (!text && (!media || media.length === 0)) {
      return res.status(400).json({
        message: "Message must contain text or media",
      });
    }

    console.log(
      "[MESSAGE API TEST] Before conversation lookup:",
      new Date().toISOString(),
    );

    // Find or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [sender, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [sender, receiverId],
      });
    }

    console.log(
      "[MESSAGE API TEST] Before message create:",
      new Date().toISOString(),
    );

    const newMessage = await Message.create({
      sender,
      receiver: receiverId,
      text,
      media,
      conversation: conversation._id,
    });

    console.log(
      "[MESSAGE API TEST] After message create:",
      new Date().toISOString(),
    );

    /*
     * Update the conversation's last message.
     * This does not require loading and saving the
     * entire conversation document.
     */
    await Conversation.updateOne(
      { _id: conversation._id },
      {
        $set: {
          lastMessage: newMessage._id,
          updatedAt: newMessage.createdAt,
        },
      },
    );

    console.log(
      "[MESSAGE API TEST] Conversation updated:",
      new Date().toISOString(),
    );

    /*
     * No populate here.
     *
     * The frontend already knows the sender information,
     * and Socket.IO sends the senderId separately.
     */
    console.log(
      "[MESSAGE API TEST] Sending response:",
      new Date().toISOString(),
    );

    return res.status(201).json({
      message: "Message sent successfully",
      newMessage,
    });
  } catch (error) {
    console.error("SEND MESSAGE ERROR:", error);

    return res.status(500).json({
      message: "Failed to send message",
      error: error.message,
    });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({
      conversation: conversationId,
    })
      .sort({ createdAt: 1 })
      .populate("sender",  "firstName otherName lastName profilePicture");

    res.status(200).json({
      message: "Chat history fetched successfully",
      messages,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch chat history",
    });
  }
};

export const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate("participants", "firstName otherName lastName profilePicture")
      .populate("lastMessage")
      .sort({ updatedAt: -1 });

    const conversationsWithUnreadCount = await Promise.all(
      conversations.map(async (conversation) => {
        const otherUser = conversation.participants.find(
          (participant) => String(participant._id) !== String(userId),
        );

        const unreadCount = otherUser
          ? await Message.countDocuments({
              conversation: conversation._id,
              sender: otherUser._id,
              receiver: userId,
              isSeen: false,
            })
          : 0;

        return {
          ...conversation.toObject(),
          unreadCount,
        };
      }),
    );

    res.status(200).json({
      message: "Conversations fetched successfully",
      conversations: conversationsWithUnreadCount,
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    res.status(500).json({
      message: "Failed to fetch conversations",
    });
  }
};

export const markMessagesAsSeen = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;
    const { otherUserId } = req.params;

    const updatedMessages = await Message.updateMany(
      {
        sender: otherUserId,

        receiver: loggedInUserId,

        isSeen: false,
      },

      {
        isSeen: true,
      },
    );

    res.status(200).json({
      message: "Messages marked as seen",
      updatedMessages,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update messages",
    });
  }
};

export const getUnreadMessageCount = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;

    const unreadCount = await Message.countDocuments({
      receiver: loggedInUserId,
      isSeen: false,
    });

    res.status(200).json({ unreadCount });
  } catch (error) {
    console.error("Unread message count error:", error);

    res.status(500).json({
      message: "Failed to fetch unread message count",
    });
  }
};