import express from "express";

import {
    createOrder,
    getMyOrders,
    getAllOrders,
    updateOrder,
} from "../controllers/orderController.js";

import {
    protect,
    authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer: Create Order
router.post(
    "/",
    protect,
    authorize("customer"),
    createOrder
);

// Customer: Get Own Orders
router.get(
    "/my-orders",
    protect,
    authorize("customer"),
    getMyOrders
);

// Admin: Get All Orders
router.get(
    "/admin/all",
    protect,
    authorize("admin"),
    getAllOrders
);

// Admin: Update Order
router.patch(
    "/admin/:orderId",
    protect,
    authorize("admin"),
    updateOrder
);

export default router;