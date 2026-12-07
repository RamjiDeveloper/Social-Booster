import Service from "../models/Service.js";

// Admin: Create Service
export const createService = async(req, res) => {
    try {
        const {
            name,
            platform,
            description,
            pricingType = "per_unit",
            pricePerUnit,
            minQuantity,
            maxQuantity,
            fulfillmentMethod,
        } = req.body;

        if (!name ||
            typeof name !== "string" ||
            name.trim() === "" ||
            !platform ||
            pricePerUnit === undefined ||
            minQuantity === undefined ||
            maxQuantity === undefined ||
            !fulfillmentMethod
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        const price = Number(pricePerUnit);
        const min = Number(minQuantity);
        const max = Number(maxQuantity);

        if (!Number.isFinite(price) ||
            price < 0 ||
            !Number.isInteger(min) ||
            !Number.isInteger(max) ||
            min < 1 ||
            max < min
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price or quantity range",
            });
        }

        if (!["fixed", "per_unit"].includes(pricingType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pricing type",
            });
        }

        if (pricingType === "fixed" && (min !== 1 || max !== 1)) {
            return res.status(400).json({
                success: false,
                message: "Fixed-fee services must have quantity 1",
            });
        }

        const service = await Service.create({
            name,
            platform,
            description,
            pricingType,
            pricePerUnit: price,
            minQuantity: min,
            maxQuantity: max,
            fulfillmentMethod,
            isActive: false,
        });

        return res.status(201).json({
            success: true,
            message: "Service created successfully. Activate it after setup.",
            service,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// Customer: Get Active Services
export const getActiveServices = async(req, res) => {
    try {
        const services = await Service.find({
            isActive: true,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: services.length,
            services,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Admin: Get All Services
export const getAllServices = async(req, res) => {
    try {
        const services = await Service.find().sort({
            createdAt: -1,
        });

        return res.status(200).json({
            success: true,
            count: services.length,
            services,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Admin: Update Service
export const updateService = async(req, res) => {
    try {
        const allowedFields = [
            "name",
            "platform",
            "description",
            "pricingType",
            "pricePerUnit",
            "minQuantity",
            "maxQuantity",
            "fulfillmentMethod",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.pricingType === "fixed") {
            updates.minQuantity = 1;
            updates.maxQuantity = 1;
        }

        const service = await Service.findByIdAndUpdate(
            req.params.id, { $set: updates }, {
                new: true,
                runValidators: true,
            }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// Admin: Activate / Deactivate Service
export const updateServiceStatus = async(req, res) => {
    try {
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false",
            });
        }

        const service = await Service.findByIdAndUpdate(
            req.params.id, { isActive }, {
                new: true,
                runValidators: true,
            }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service status updated successfully",
            service,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};