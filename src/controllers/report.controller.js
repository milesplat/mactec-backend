import Report from "../models/Report.model.js";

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
        .populate( "reporter", "name email role")
        .populate( "targetUser", "name email")
        .populate( "targetPost", "text");

        res.status(200).json({ reports });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch report"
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