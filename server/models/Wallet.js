import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ["credit", "debit"],
        required: true,
    },

    amountPaise: {
        type: Number,
        required: true,
        min: 1,
    },

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200,
    },

    status: {
        type: String,
        enum: ["Success", "Pending", "Failed"],
        default: "Success",
    },

    reference: {
        type: String,
        default: null,
    },
}, {
    timestamps: true,
});

const walletSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
        index: true,
    },

    balancePaise: {
        type: Number,
        default: 0,
        min: 0,
    },

    transactions: {
        type: [transactionSchema],
        default: [],
    },
}, {
    timestamps: true,
});

const Wallet = mongoose.model("Wallet", walletSchema);

export default Wallet;