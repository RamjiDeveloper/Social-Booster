import express from "express";

import {
    createService,
    getActiveServices,
    getAllServices,
    updateService,
    updateServiceStatus,
} from "../controllers/serviceController.js";

import {
    protect,
    authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer: Get Active Services
router.get("/", getActiveServices);

// Admin: Get All Services
router.get(
    "/admin/all",
    protect,
    authorize("admin"),
    getAllServices
);

// Admin: Create Service
router.post(
    "/",
    protect,
    authorize("admin"),
    createService
);

// Admin: Update Service
router.patch(
    "/:id",
    protect,
    authorize("admin"),
    updateService
);

// Admin: Activate / Deactivate Service
router.patch(
    "/:id/status",
    protect,
    authorize("admin"),
    updateServiceStatus
);

export default router;