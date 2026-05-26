import Notification from "../models/Notification.model.js";


export const  createNotification = async ({
    recipient,

    sender,

    type,

    post = null,

    comment = null,
}) => {
    try {
        // prevent self notifications
        if(
            recipient.toString() === sender.toString()
        ){
            return;
        }

        const notification = await Notification.create({

            recipient,

            sender,

            type,

            post,

            comment,
        });

        return notification;
    } catch (error) {
        console.error( "Notification Error:", error )
    }
}