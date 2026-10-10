import mongoose from "mongoose";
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

    const limit = Math.min(Number(req.query.limit) || 30, 50);
    const beforeCreatedAt = req.query.beforeCreatedAt;
    const beforeId = req.query.beforeId;

    const filter = {
      conversation: conversationId,
    };

    // When loading older messages, only fetch messages
    // older than the oldest currently loaded message.
    if (beforeCreatedAt && beforeId) {
      filter.$or = [
        {
          createdAt: {
            $lt: new Date(beforeCreatedAt),
          },
        },
        {
          createdAt: new Date(beforeCreatedAt),
          _id: {
            $lt: beforeId,
          },
        },
      ];
    }

    const messages = await Message.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .limit(limit + 1)
      .populate(
        "sender",
        "firstName otherName lastName profilePicture",
      );

    const hasMore = messages.length > limit;

    if (hasMore) {
      messages.pop();
    }

    // Database returned newest → oldest.
    // The frontend wants chronological order.
    messages.reverse();

    const oldestMessage = messages[0];

    res.status(200).json({
      message: "Chat history fetched successfully",
      messages,
      hasMore,
      nextCursor: oldestMessage
        ? {
            createdAt: oldestMessage.createdAt,
            id: oldestMessage._id,
          }
        : null,
    });
  } catch (error) {
    console.error("Get chat history error:", error);

    res.status(500).json({
      message: "Failed to fetch chat history",
    });
  }
};

export const getConversations = async (req, res) => {
  const totalStart = Date.now();

  try {
    const userId = req.user.id;

    console.log("\n[MESSAGE DEBUG] getConversations started");

    // 1. Conversation query
    const conversationsStart = Date.now();

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate(
        "participants",
        "firstName otherName lastName profilePicture",
      )
      .populate("lastMessage")
      .sort({ updatedAt: -1 });

    console.log(
      `[MESSAGE DEBUG] Conversation query: ${
        Date.now() - conversationsStart
      }ms`,
    );

    if (conversations.length === 0) {
      console.log(
        `[MESSAGE DEBUG] TOTAL: ${Date.now() - totalStart}ms`,
      );

      return res.status(200).json({
        message: "Conversations fetched successfully",
        conversations: [],
      });
    }

    const conversationIds = conversations.map(
      (conversation) => conversation._id,
    );

    // 2. Unread message aggregation
    const unreadStart = Date.now();

    const unreadMessages = await Message.aggregate([
      {
        $match: {
          conversation: { $in: conversationIds },
          receiver: new mongoose.Types.ObjectId(userId),
          isSeen: false,
        },
      },
      {
        $group: {
          _id: "$conversation",
          unreadCount: { $sum: 1 },
        },
      },
    ]);

    console.log(
      `[MESSAGE DEBUG] Unread aggregation: ${
        Date.now() - unreadStart
      }ms`,
    );

    // 3. Build unread map
    const mapStart = Date.now();

    const unreadCountMap = new Map(
      unreadMessages.map((item) => [
        String(item._id),
        item.unreadCount,
      ]),
    );

    const conversationsWithUnreadCount = conversations.map(
      (conversation) => ({
        ...conversation.toObject(),
        unreadCount:
          unreadCountMap.get(String(conversation._id)) || 0,
      }),
    );

    console.log(
      `[MESSAGE DEBUG] Response preparation: ${
        Date.now() - mapStart
      }ms`,
    );

    console.log(
      `[MESSAGE DEBUG] TOTAL: ${Date.now() - totalStart}ms`,
    );

    res.status(200).json({
      message: "Conversations fetched successfully",
      conversations: conversationsWithUnreadCount,
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    console.log(
      `[MESSAGE DEBUG] FAILED after: ${
        Date.now() - totalStart
      }ms`,
    );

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