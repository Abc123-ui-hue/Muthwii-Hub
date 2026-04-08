const Payment = require('../models/Payment');

// Fetch all payments for the admin ledger
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find().sort({ createdAt: -1 });
        res.status(200).json(payments);
    } catch (error) {
        console.error("Error fetching payments:", error);
        res.status(500).json({ error: "Failed to fetch payments" });
    }
};

// Manually verify a payment
const verifyPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const payment = await Payment.findById(id);
        
        if (!payment) {
            return res.status(404).json({ error: "Payment not found" });
        }

        payment.status = 'VERIFIED';
        await payment.save();

        res.status(200).json({ message: "Payment verified successfully", payment });
    } catch (error) {
        console.error("Error verifying payment:", error);
        res.status(500).json({ error: "Failed to verify payment" });
    }
};

module.exports = {
    getAllPayments,
    verifyPayment
};
