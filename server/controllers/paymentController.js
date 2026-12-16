import Razorpay from "razorpay";
import crypto from "node:crypto";
import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Wallet from "../models/Wallet.js";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (!keyId || !keySecret) {
    throw new Error("Razorpay API keys missing. Check server/.env");
}

const razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
});

// 1. Create Razorpay Order
export const createPaymentOrder = async(req, res) => {
    try {
        const { amount } = req.body;

        if (!Number.isSafeInteger(amount) ||
            amount < 100 ||
            amount > 50000
        ) {
            return res.status(400).json({
                success: false,
                message: "Amount must be between ₹100 and ₹50,000",
            });
        }

        const order = await razorpay.orders.create({
            amount: amount * 100,
            currency: "INR",
            receipt: `SB_${Date.now()}`,
            notes: {
                userId: req.user._id.toString(),
                purpose: "wallet_add_funds",
            },
        });

        await Payment.create({
            user: req.user._id,
            razorpayOrderId: order.id,
            amountPaise: order.amount,
            currency: order.currency,
            status: "Created",
        });

        return res.status(201).json({
            success: true,
            order,
            keyId,
        });

    } catch (error) {
        console.error("Create payment order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create payment order",
        });
    }
};


// 2. Verify Payment and Credit Wallet
export const verifyPayment = async(req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
    } = req.body;

    if (!razorpay_order_id ||
        !razorpay_payment_id ||
        !razorpay_signature
    ) {
        return res.status(400).json({
            success: false,
            message: "Payment verification details are required",
        });
    }

    try {
        // Find payment belonging to logged-in user
        const paymentRecord = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            user: req.user._id,
        });

        if (!paymentRecord) {
            return res.status(404).json({
                success: false,
                message: "Payment order not found",
            });
        }

        // Generate expected signature
        const expectedSignature = crypto
            .createHmac("sha256", keySecret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        // Compare signatures safely
        const expectedBuffer = Buffer.from(expectedSignature);
        const receivedBuffer = Buffer.from(razorpay_signature);

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature",
            });
        }

        // Fetch actual payment details from Razorpay
        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        // Confirm payment details
        if (
            razorpayPayment.order_id !== razorpay_order_id ||
            razorpayPayment.amount !== paymentRecord.amountPaise ||
            razorpayPayment.currency !== paymentRecord.currency ||
            razorpayPayment.status !== "captured"
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment is not successfully captured",
            });
        }

        const session = await mongoose.startSession();

        let alreadyCredited = false;

        try {
            await session.withTransaction(async() => {
                const currentPayment = await Payment.findOne({
                    razorpayOrderId: razorpay_order_id,
                    user: req.user._id,
                }).session(session);

                if (!currentPayment) {
                    throw new Error("Payment record not found");
                }

                // Prevent duplicate wallet credit
                if (
                    currentPayment.status === "Captured" ||
                    currentPayment.creditedAt
                ) {
                    alreadyCredited = true;
                    return;
                }

                const paymentUpdate = await Payment.updateOne({
                    _id: currentPayment._id,
                    status: "Created",
                    creditedAt: null,
                }, {
                    $set: {
                        razorpayPaymentId: razorpay_payment_id,
                        status: "Captured",
                        signatureVerified: true,
                        creditedAt: new Date(),
                    },
                }, { session });

                if (paymentUpdate.modifiedCount !== 1) {
                    throw new Error("Payment has already been processed");
                }

                // Credit wallet exactly once
                await Wallet.updateOne({ user: req.user._id }, {
                    $setOnInsert: {
                        user: req.user._id,
                    },
                    $inc: {
                        balancePaise: paymentRecord.amountPaise,
                    },
                    $push: {
                        transactions: {
                            type: "credit",
                            amountPaise: paymentRecord.amountPaise,
                            description: "Wallet added through Razorpay",
                            status: "Success",
                            reference: razorpay_payment_id,
                        },
                    },
                }, {
                    upsert: true,
                    session,
                });
            });

        } finally {
            await session.endSession();
        }

        return res.status(200).json({
            success: true,
            alreadyCredited,
            message: alreadyCredited ?
                "Payment was already credited to your wallet" :
                "Payment verified and wallet credited successfully",
        });

    } catch (error) {
        console.error("Payment verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Payment verification failed. Please contact support if money was deducted.",
        });
    }
};