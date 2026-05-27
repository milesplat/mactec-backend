import multer from "multer";

import pkg from "multer-storage-cloudinary";

const { CloudinaryStorage } = pkg;

import cloudinary from "../config/cloudinary.js";


const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        let resourceType = "image";

        if(file.mimetype.startsWith("video")){
            resourceType = "video";
        }

        return {
            folder: "mactec",

            resource_type: resourceType,

            allowed_formats: [
                "jpg",
                "png",
                "jpeg",
                "webp",
                "mp4",
                "mov",
                "avi",
            ]
        }
    }
});

const upload = multer({ storage, });

export default upload;