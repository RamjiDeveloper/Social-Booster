import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },

    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },

    // Link order to Service Catalog
    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        default: null,
        index: true,
    },

    platform: {
        type: String,
        required: true,
        enum: [
            "instagram",
            "facebook",
            "youtube",
            "telegram",
            "twitter",
            "other",
        ],
    },

    service: {
        type: String,
        required: true,
        trim: true,
    },

    targetUrl: {
        type: String,
        required: true,
        trim: true,
    },

    quantity: {
        type: Number,
        required: true,
        min: 1,
    },

    unitPrice: {
        type: Number,
        required: true,
        min: 0,
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0,
    },

    status: {
        type: String,
        enum: [
            "Pending",
            "Processing",
            "In Progress",
            "Completed",
            "Cancelled",
            "Failed",
        ],
        default: "Pending",
        index: true,
    },

    target: {
        type: Number,
        default: 0,
        min: 0,
    },

    delivered: {
        type: Number,
        default: 0,
        min: 0,
    },
}, {
    timestamps: true,
});

const Order = mongoose.model("Order", orderSchema);

export default Order;