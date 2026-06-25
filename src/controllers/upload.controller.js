import cloudinary from "../config/cloudinary.js";

export const uploadMedia = async (req, res) => {
  try {

    if (!req.files || req.files.length === 0) {
  return res.status(400).json({
    message: "No files uploaded",
  });
}

const uploadedMedia = req.files.map((file) => ({
  url: file.path,
  publicId: file.filename,
  type: file.mimetype.startsWith("video")
    ? "video"
    : "image",
}));

    res.status(200).json({
      uploadedMedia,
    });

  } catch (error) {

    console.error("UPLOAD ERROR:", error);

    res.status(500).json({
      message: "Failed to upload files",
    });

  }
};