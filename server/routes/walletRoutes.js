import express from "express";

import {
    getWallet,
    addDemoFunds,
    resetDemoWallet,
} from "../controllers/walletController.js";

import {
    protect,
    authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer: Get Wallet
router.get(
    "/",
    protect,
    authorize("customer"),
    getWallet
);

// Customer: Add Demo Funds
router.post(
    "/add-funds",
    protect,
    authorize("customer"),
    addDemoFunds
);

// Customer: Reset Demo Wallet
router.delete(
    "/reset",
    protect,
    authorize("customer"),
    resetDemoWallet
);

export default router;