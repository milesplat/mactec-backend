import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
    reporter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    targetUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },

    targetPost: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
    },

    targetComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
    },

    reason: {
        type: String,
         enum: [
            "scam_fraud",
            "misleading",
            "fake_business",
            "spam",
            "inappropriate",
            "harassment",
            "other",
        ],
        required: true,
    },

    description: {
        type: String,
    },

    status: {
        type: String,

        enum: ["pending", "reviewed", "resolved"],

        default: "pending"
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },

}, { timestamps: true, });

const Report = mongoose.model("Report", reportSchema);

export default Report;