const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    merchantRequestID: {
        type: String,
        required: true,
        unique: true
    },
    checkoutRequestID: {
        type: String,
        required: true,
        unique: true
    },
    amount: {
        type: Number,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'COMPLETED', 'FAILED', 'VERIFIED'],
        default: 'PENDING'
    },
    resultDesc: {
        type: String,
    },
    paymentMethod: {
        type: String,
        default: 'MPESA_STK'
    },
    transactionType: {
        type: String, // e.g., 'Ad Campaign', 'Marketplace Promotion'
        default: 'GENERAL'
    },
    accountReference: {
        type: String,
        default: 'MuthwiiHub'
    }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
