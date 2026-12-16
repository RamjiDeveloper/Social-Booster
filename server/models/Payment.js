import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },

    razorpayOrderId: {
        type: String,
        required: true,
        unique: true,
    },

    razorpayPaymentId: {
        type: String,
        default: undefined,
        unique: true,
        sparse: true,
    },

    amountPaise: {
        type: Number,
        required: true,
        min: 1,
    },

    currency: {
        type: String,
        default: "INR",
    },

    status: {
        type: String,
        enum: ["Created", "Captured", "Failed"],
        default: "Created",
    },

    signatureVerified: {
        type: Boolean,
        default: false,
    },

    creditedAt: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
});

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;