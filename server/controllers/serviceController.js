import Service from "../models/Service.js";

// Admin: Create Service
export const createService = async(req, res) => {
    try {
        const {
            name,
            platform,
            description,
            pricePerUnit,
            minQuantity,
            maxQuantity,
            fulfillmentMethod,
        } = req.body;

        if (!name ||
            !platform ||
            pricePerUnit === undefined ||
            !minQuantity ||
            !maxQuantity ||
            !fulfillmentMethod
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        if (Number(maxQuantity) < Number(minQuantity)) {
            return res.status(400).json({
                success: false,
                message: "Maximum quantity cannot be less than minimum quantity",
            });
        }

        const service = await Service.create({
            name,
            platform,
            description,
            pricePerUnit,
            minQuantity,
            maxQuantity,
            fulfillmentMethod,
        });

        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            service,
        });
    } catch (error) {
        return res.status(500).json({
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
        const service = await Service.findByIdAndUpdate(
            req.params.id,
            req.body, {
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
        return res.status(500).json({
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
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};