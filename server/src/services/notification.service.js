import Notification from "../models/notification.js";
import ApiError from "../utils/ApiError.js";

const createNotification = async ({
    recipient,
    workspace,
    type,
    message,
    entityType = null,
    entityId = null,
}) => {

    return await Notification.create({
        recipient,
        workspace,
        type,
        message,
        entityType,
        entityId,
    });
};


const getMyNotifications = async (userId) => {

    return await Notification.find({
        recipient: userId,
    })
        .populate(
            "workspace",
            "title icon color"
        )
        .sort({
            createdAt: -1,
        });
};


const markAsRead = async (
    notificationId,
    userId
) => {

    const notification =
        await Notification.findOne({
            _id: notificationId,
            recipient: userId,
        });

    if (!notification) {
        throw new ApiError(
            404,
            "Notification not found"
        );
    }

    notification.isRead = true;

    await notification.save();

    return notification;
};


const markAllAsRead = async (userId) => {

    await Notification.updateMany(
        {
            recipient: userId,
            isRead: false,
        },
        {
            $set: {
                isRead: true,
            },
        }
    );

    return true;
};


const deleteNotification = async (
    notificationId,
    userId
) => {

    const notification =
        await Notification.findOneAndDelete({
            _id: notificationId,
            recipient: userId,
        });

    if (!notification) {
        throw new ApiError(
            404,
            "Notification not found"
        );
    }

    return notification;
};


export default {
    createNotification,
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
};