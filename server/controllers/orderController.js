import mongoose from "mongoose";
import Order from "../models/Order.js";
import Service from "../models/Service.js";

// Generate unique Order ID
const generateOrderId = () => {
    return `SB-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
};

// @desc    Create new order using Service Catalog
// @route   POST /api/orders
// @access  Customer
export const createOrder = async(req, res) => {
    try {
        const {
            serviceId,
            targetUrl,
            quantity,
        } = req.body;

        // Validate required fields
        if (!serviceId || !targetUrl || quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide service, target URL and quantity",
            });
        }

        // Validate MongoDB Service ID
        if (!mongoose.Types.ObjectId.isValid(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        // Find active service from database
        const selectedService = await Service.findOne({
            _id: serviceId,
            isActive: true,
        });

        if (!selectedService) {
            return res.status(404).json({
                success: false,
                message: "Service not found or currently unavailable",
            });
        }

        // Validate quantity
        const parsedQuantity = Number(quantity);

        if (!Number.isSafeInteger(parsedQuantity) ||
            parsedQuantity < selectedService.minQuantity ||
            parsedQuantity > selectedService.maxQuantity
        ) {
            return res.status(400).json({
                success: false,
                message: `Quantity must be between ${selectedService.minQuantity} and ${selectedService.maxQuantity}`,
            });
        }

        // Validate target URL
        if (
            typeof targetUrl !== "string" ||
            !targetUrl.trim() ||
            targetUrl.trim().length > 2048
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid target URL",
            });
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(targetUrl.trim());
        } catch {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid target URL",
            });
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                success: false,
                message: "Only HTTP and HTTPS URLs are allowed",
            });
        }

        // Calculate price from database, never from frontend
        // Calculate price from database
        const unitPrice = selectedService.pricePerUnit;

        let totalAmount;

        if (selectedService.pricingType === "fixed") {
            totalAmount = Number(unitPrice.toFixed(2));
        } else {
            totalAmount = Number(
                (parsedQuantity * unitPrice).toFixed(2)
            );
        }

        // Create order
        const order = await Order.create({
            orderId: generateOrderId(),
            customer: req.user._id,

            serviceId: selectedService._id,
            platform: selectedService.platform,
            service: selectedService.name,

            targetUrl: parsedUrl.toString(),
            quantity: parsedQuantity,

            unitPrice,
            totalAmount,

            status: "Pending",
            target: parsedQuantity,
            delivered: 0,
        });

        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            order,
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create order",
        });
    }
};


// @desc    Get logged-in customer's orders
// @route   GET /api/orders/my-orders
// @access  Customer
export const getMyOrders = async(req, res) => {
    try {
        const orders = await Order.find({
            customer: req.user._id,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });

    } catch (error) {
        console.error("Get my orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders",
        });
    }
};


// @desc    Admin gets all customer orders
// @route   GET /api/orders/admin/all
// @access  Admin
export const getAllOrders = async(req, res) => {
    try {
        const orders = await Order.find()
            .populate("customer", "name email")
            .populate(
                "serviceId",
                "name platform pricePerUnit pricingType"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });

    } catch (error) {
        console.error("Get all orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch all orders",
        });
    }
};


// @desc    Admin updates order status and delivery
// @route   PATCH /api/orders/admin/:orderId
// @access  Admin
export const updateOrder = async(req, res) => {
    try {
        const { status, delivered } = req.body;
        const { orderId } = req.params;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "In Progress",
            "Completed",
            "Cancelled",
            "Failed",
        ];

        if (status === undefined && delivered === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide status or delivered quantity",
            });
        }

        if (
            status !== undefined &&
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status",
            });
        }

        const order = await Order.findOne({ orderId });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        if (delivered !== undefined) {
            const parsedDelivered = Number(delivered);

            if (!Number.isSafeInteger(parsedDelivered) ||
                parsedDelivered < 0 ||
                parsedDelivered > order.quantity
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Delivered quantity must be between 0 and ordered quantity",
                });
            }

            order.delivered = parsedDelivered;
        }

        if (status !== undefined) {
            order.status = status;
        }

        await order.save();

        const updatedOrder = await Order.findById(order._id)
            .populate("customer", "name email")
            .populate("serviceId", "name platform pricePerUnit");

        return res.status(200).json({
            success: true,
            message: "Order updated successfully",
            order: updatedOrder,
        });

    } catch (error) {
        console.error("Update order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update order",
        });
    }
};