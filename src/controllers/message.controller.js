import Conversation from "../models/Conversation.model.js";
import Message from "../models/Message.model.js";

export const sendMessage = async (req, res) => {
  try {

    const sender = req.user.id;

    const { receiverId } = req.params;

    const { text, media } = req.body;

    // Prevent empty messages
    if (
      !text &&
      (!media || media.length === 0)
    ) {
      return res.status(400).json({
        message:
          "Message must contain text or media",
      });
    }

     // 1. Find or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [sender, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [sender, receiverId],
      });
    }

    const newMessage = await Message.create({
      sender,
      receiver: receiverId,
      text,
      media,
      conversation: conversation._id,
    });

     // 3. Update conversation last message
    conversation.lastMessage = message._id;
    conversation.updatedAt = Date.now();
    await conversation.save();


    await newMessage.populate(
      "sender",
      "name profilePicture"
    );

    res.status(201).json({
      message: "Message sent successfully",
      newMessage,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to send message",
    });

  }
};

// export const getChatHistory = async (req, res) => {
//   try {
//     const loggedInUserId = req.user.id;

//     const { receiverId } = req.params;

//     const messages = await Message.find({
//         $or:[
//             {
//                 sender: loggedInUserId,
//                 receiver: receiverId,
//             },
//             {
//                 sender: receiverId,
//                 receiver: loggedInUserId,
//             },
//         ],
//     })
//     .sort({ createdAt: 1 })
//     .populate("sender", "name profilePicture");

//     res.status(200).json({
//         message: "Chat history fetched successfully",

//         messages,
//     });
//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       message: "Failed to fetch chat history",
//     });

//   }
// };

// export const getConversations = async (req, res) => {
//     try {
//         const loggedInUserId = req.user.id;

//         const allMessages = await Message.find({
//            $or: [

//             {
//               sender: loggedInUserId,
//             },

//             {
//               receiver: loggedInUserId,
//             },

//            ],

//         })
//         .sort({ createdAt: -1 })
//         .populate(
//           "sender",
//           "name profilePicture"
//         )
//         .populate(
//           "receiver",
//           "name profilePicture"
//         );

//         res.status(200).json({
//             message: "Conversations fetched successfully",
//             allMessages
//         })
//     } catch (error) {
//       console.error(error);

//       res.status(500).json({
//         message: "Failed to fetch conversations",
//       });
//     }
// };

export const getChatHistory = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({
      conversation: conversationId,
    })
      .sort({ createdAt: 1 })
      .populate("sender", "name profilePicture");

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
      .populate("participants", "name profilePicture")
      .populate("lastMessage")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      message: "Conversations fetched successfully",
      conversations,
    });

  } catch (error) {
    console.error(error);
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
      }
    );

    res.status(200).json({
        message: "Messages marked as seen",
        updatedMessages,
    })
  } catch (error) {
    res.status(500).json({
        message: "Failed to update messages"
    })
  }
}