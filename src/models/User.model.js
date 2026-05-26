import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
    },

    email:{
        type: String,
        required: true,
        unique: true,
    },

    password:{
        type: String,
        required: true,
    },

    role:{
        type: String,
        enum: ["user", "business", "admin"],
    },

    profilePicture:{
        type: String,
        default: "",
    },

    bio:{
        type: String,
        default: "",
    },

    location:{
        type: String,
        default: "",
    },

    followers:{
        type:[
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            }
        ],
        default: []
    },

    following:{
        type:[
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            }
        ],
        default: []
    },

    savedPosts:{
        type: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Post"
            }
        ],
        default: []
    }

    
}, { timestamps: true })

const User = mongoose.model("User", userSchema);

export default User;