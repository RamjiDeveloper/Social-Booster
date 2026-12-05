import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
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
        index: true,
    },

    description: {
        type: String,
        trim: true,
        default: "",
    },

    pricePerUnit: {
        type: Number,
        required: true,
        min: 0,
    },

    minQuantity: {
        type: Number,
        required: true,
        min: 1,
    },

    maxQuantity: {
        type: Number,
        required: true,
        min: 1,
    },

    fulfillmentMethod: {
        type: String,
        enum: [
            "official_api",
            "authorized_provider",
            "manual",
        ],
        required: true,
    },

    isActive: {
        type: Boolean,
        default: true,
        index: true,
    },
}, {
    timestamps: true,
});

serviceSchema.index({ platform: 1, name: 1 });

const Service = mongoose.model("Service", serviceSchema);

export default Service;