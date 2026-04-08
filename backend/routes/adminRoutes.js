const express = require('express');
const router = express.Router();
const { getAllPayments, verifyPayment } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Route: Get all payments (Admin only)
router.get('/payments', protect, adminOnly, getAllPayments);

// Route: Verify a specific payment by ID (Admin only)
router.put('/payments/:id/verify', protect, adminOnly, verifyPayment);

module.exports = router;
