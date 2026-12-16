import Wallet from "../models/Wallet.js";

// @desc    Get logged-in customer's wallet
// @route   GET /api/wallet
// @access  Customer
export const getWallet = async(req, res) => {
    try {
        let wallet = await Wallet.findOne({
            user: req.user._id,
        });

        if (!wallet) {
            wallet = await Wallet.create({
                user: req.user._id,
                balancePaise: 0,
                transactions: [],
            });
        }

        return res.status(200).json({
            success: true,
            wallet,
        });

    } catch (error) {
        console.error("Get wallet error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch wallet",
        });
    }
};


// @desc    Add demo funds
// @route   POST /api/wallet/add-funds
// @access  Customer

export const addDemoFunds = async(req, res) => {
    try {
        const amount = Number(req.body.amount);

        if (!Number.isSafeInteger(amount) ||
            amount < 100 ||
            amount > 50000
        ) {
            return res.status(400).json({
                success: false,
                message: "Amount must be between ₹100 and ₹50,000",
            });
        }

        const amountPaise = amount * 100;

        // Find existing wallet or create a new one
        let wallet = await Wallet.findOne({
            user: req.user._id,
        });

        if (!wallet) {
            wallet = await Wallet.create({
                user: req.user._id,
                balancePaise: 0,
                transactions: [],
            });
        }

        // Add demo balance
        wallet.balancePaise += amountPaise;

        // Add transaction history
        wallet.transactions.push({
            type: "credit",
            amountPaise,
            description: "Demo funds added",
            status: "Success",
            reference: `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        });

        await wallet.save();

        return res.status(200).json({
            success: true,
            message: "Demo funds added successfully",
            wallet,
        });

    } catch (error) {
        console.error("Add demo funds error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add demo funds",
        });
    }
};



// @desc    Reset demo wallet
// @route   DELETE /api/wallet/reset
// @access  Customer
export const resetDemoWallet = async(req, res) => {
    try {
        const wallet = await Wallet.findOneAndUpdate({
            user: req.user._id,
        }, {
            $set: {
                balancePaise: 0,
                transactions: [],
            },
        }, {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true,
        });

        return res.status(200).json({
            success: true,
            message: "Demo wallet reset successfully",
            wallet,
        });

    } catch (error) {
        console.error("Reset demo wallet error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reset demo wallet",
        });
    }
};