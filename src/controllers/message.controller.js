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

    const newMessage = await Message.create({
      sender,
      receiver: receiverId,
      text,
      media,
    });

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

export const getChatHistory = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;

    const { receiverId } = req.params;

    const messages = await Message.find({
        $or:[
            {
                sender: loggedInUserId,
                receiver: receiverId,
            },
            {
                sender: receiverId,
                receiver: loggedInUserId,
            },
        ],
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
        const loggedInUserId = req.user.id;

        const allMessages = await Message.find({
           $or: [

            {
              sender: loggedInUserId,
            },

            {
              receiver: loggedInUserId,
            },

           ],

        })
        .sort({ createdAt: -1 })
        .populate(
          "sender",
          "name profilePicture"
        )
        .populate(
          "receiver",
          "name profilePicture"
        );

        res.status(200).json({
            message: "Conversations fetched successfully",
            allMessages
        })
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