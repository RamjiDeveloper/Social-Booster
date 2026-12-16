import express from "express";

import {
    createPaymentOrder,
    verifyPayment,
} from "../controllers/paymentController.js";

import {
    protect,
    authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Create Razorpay Order
router.post(
    "/create-order",
    protect,
    authorize("customer"),
    createPaymentOrder
);

// Verify Razorpay Payment
router.post(
    "/verify",
    protect,
    authorize("customer"),
    verifyPayment
);

export default router;