import Report from "../models/Report.model.js";
import Post from "../models/Post.model.js";
import cloudinary from "../config/cloudinary.js";

export const createReport = async (req, res) => {
    try {
        const reporter = req.user.id;

        const {
            targetUser,
            targetPost,
            targetComment,
            reason,
            description,
        } = req.body;

        const report = await Report.create({
            reporter,

            targetUser,

            targetPost,

            targetComment,

            reason,

            description,
        });

        res.status(201).json({
            message: "Report submitted successfully",

            report,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to submit report"
        });
    }
};

export const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .sort({ createdAt: -1 })
      .populate(
        "reporter",
        "firstName otherName lastName email profilePicture",
      )
      .populate(
        "targetUser",
        "firstName otherName lastName email",
      )
      .populate({
        path: "targetPost",
        select: "text media user location postType createdAt",
        populate: {
          path: "user",
          select: "firstName otherName lastName email profilePicture",
        },
      });

    return res.status(200).json({ reports });
  } catch (error) {
    console.error("Fetch reports error:", error);
    return res.status(500).json({
      message: "Failed to fetch reports",
    });
  }
};

export const reviewReport = async (req, res) => {
    try {
        const { reportId } = req.params;

        const moderatorId = req.user.id;

        const report = await Report.findById( reportId );

        if(!report) {
            return res.status(404).json({ message: "Report not found", });
        }

        report.status = "reviewed";

        report.reviewedBy = moderatorId;

        await report.save();

        res.status(200).json({
            message: "Report reviewed successfully",

            report,
        });
    } catch (error) {
       console.error(error);

       res.status(500).json({
            message: "Failed to review report"
       }); 
    }
}

export const deleteReportedPost = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Delete associated media from Cloudinary first.
    const mediaFiles = (post.media || []).filter(
      (media) => media.publicId,
    );

    const cleanupResults = await Promise.allSettled(
      mediaFiles.map((media) =>
        cloudinary.uploader.destroy(media.publicId, {
          resource_type:
            media.type === "video" ? "video" : "image",
        }),
      ),
    );

    const failedCleanup = cleanupResults.some((result) => {
      if (result.status === "rejected") {
        return true;
      }

      // "not found" is okay: the file is already absent.
      return !["ok", "not found"].includes(
        result.value?.result,
      );
    });

    if (failedCleanup) {
      console.error(
        "Some Cloudinary files could not be deleted for post:",
        postId,
        cleanupResults,
      );

      return res.status(502).json({
        message:
          "Some media files could not be deleted. The post was kept in the database; please retry.",
      });
    }

    // Delete the post and its associated reports.
    await Post.findByIdAndDelete(postId);
    await Report.deleteMany({ targetPost: postId });

    return res.status(200).json({
      message:
        "Post, associated media, and reports deleted successfully",
    });
  } catch (error) {
    console.error("Delete reported post error:", error);

    return res.status(500).json({
      message: "Failed to delete the reported post",
    });
  }
};

