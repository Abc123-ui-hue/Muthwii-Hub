const express = require('express');
const router = express.Router();
const {
    generateToken,
    stkPush,
    stkCallback
} = require('../controllers/mpesaController');

// Route: Initiate STK Push
// Requires the generateToken middleware first to get the OAuth token
router.post('/stkpush', generateToken, stkPush);

// Route: Receive Callback from Safaricom
router.post('/callback', stkCallback);

module.exports = router;
