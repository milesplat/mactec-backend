import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    sender:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    receiver:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    text:{
        type: String,
    },

    media:{
        type: Array,
        default: []
    },

    isSeen:{
        type: Boolean,
        default: false
    },

    conversation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
    },
    
}, {timestamps: true});

// Conversation history
messageSchema.index({
  conversation: 1,
  createdAt: -1,
  _id: -1,
});

// Unread messages per conversation
messageSchema.index({
  conversation: 1,
  receiver: 1,
  isSeen: 1,
});

// Overall unread message count
messageSchema.index({
  receiver: 1,
  isSeen: 1,
});

const Message = mongoose.model("Message", messageSchema);

export default Message;