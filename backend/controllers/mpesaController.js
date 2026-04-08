const axios = require('axios');
const Payment = require('../models/Payment');

// Middleware to generate Daraja OAuth Token
const generateToken = async (req, res, next) => {
    try {
        const secret = process.env.DARAJA_CONSUMER_SECRET;
        const consumer = process.env.DARAJA_CONSUMER_KEY;

        if (!secret || !consumer) {
            return res.status(500).json({ error: "Missing Daraja Credentials in .env" });
        }

        const auth = Buffer.from(`${consumer}:${secret}`).toString('base64');

        const response = await axios.get(
            "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
            {
                headers: {
                    Authorization: `Basic ${auth}`,
                },
            }
        );

        req.token = response.data.access_token;
        next();
    } catch (error) {
        console.error("Token Generation Error:", error.response?.data || error.message);
        res.status(400).json({ error: "Failed to generate Daraja Token" });
    }
};

// Controller: Initiate STK Push
const stkPush = async (req, res) => {
    try {
        const { phone, amount, transactionType } = req.body;

        // Basic validation
        if (!phone || !amount) {
            return res.status(400).json({ error: "Phone and amount are required" });
        }

        // Properly format phone number (e.g. 07... to 2547...)
        const formattedPhone = phone.startsWith('0') ? `254${phone.substring(1)}` : phone;

        const shortCode = process.env.DARAJA_SHORTCODE;
        const passkey = process.env.DARAJA_PASSKEY;
        
        // Generate Timestamp (YYYYMMDDHHmmss)
        const date = new Date();
        const timestamp = 
            date.getFullYear() +
            ("0" + (date.getMonth() + 1)).slice(-2) +
            ("0" + date.getDate()).slice(-2) +
            ("0" + date.getHours()).slice(-2) +
            ("0" + date.getMinutes()).slice(-2) +
            ("0" + date.getSeconds()).slice(-2);

        // STK Password = Base64(Shortcode + Passkey + Timestamp)
        const password = Buffer.from(shortCode + passkey + timestamp).toString("base64");

        const data = {
            BusinessShortCode: shortCode,
            Password: password,
            Timestamp: timestamp,
            TransactionType: "CustomerPayBillOnline",
            Amount: Math.ceil(Number(amount)),
            PartyA: formattedPhone,
            PartyB: shortCode,
            PhoneNumber: formattedPhone,
            CallBackURL: process.env.DARAJA_CALLBACK_URL,
            AccountReference: "Muthwii Hub",
            TransactionDesc: transactionType || "Service Payment",
        };

        const response = await axios.post(
            "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
            data,
            {
                headers: {
                    Authorization: `Bearer ${req.token}`,
                },
            }
        );

        // Extract Response Data
        // e.g. { MerchantRequestID, CheckoutRequestID, ResponseCode, ResponseDescription, CustomerMessage }
        const { MerchantRequestID, CheckoutRequestID, CustomerMessage } = response.data;

        // Save PENDING transaction to DB
        // If DB is connected, save it. Otherwise just return success for UI flow testing.
        if (process.env.MONGO_URI) {
            await Payment.create({
                merchantRequestID: MerchantRequestID,
                checkoutRequestID: CheckoutRequestID,
                amount: Math.ceil(Number(amount)),
                phoneNumber: formattedPhone,
                status: 'PENDING',
                transactionType: transactionType || 'GENERAL'
            });
        }

        res.status(200).json({
            message: "STK Push Initiated",
            customerMessage: CustomerMessage,
            checkoutRequestID: CheckoutRequestID
        });

    } catch (error) {
        console.error("STK Push Error:", error.response?.data || error.message);
        res.status(400).json({ error: "STK Push Failed", details: error.response?.data });
    }
};

// Controller: Callback Webhook (From Safaricom)
const stkCallback = async (req, res) => {
    try {
        const callbackData = req.body?.Body?.stkCallback;
        
        if (!callbackData) {
            console.log("Invalid callback data received.");
            return res.status(400).json({ error: "Invalid Callback Data" });
        }

        const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = callbackData;

        // ResultCode 0 means Success
        const isSuccess = ResultCode === 0;

        let paymentMethod = "MPESA_STK";
        
        // Find existing transaction in DB
        const transaction = await Payment.findOne({ checkoutRequestID: CheckoutRequestID });
        
        if (transaction) {
            transaction.status = isSuccess ? 'COMPLETED' : 'FAILED';
            transaction.resultDesc = ResultDesc;
            await transaction.save();
            console.log(`Payment ${CheckoutRequestID} updated to ${transaction.status}`);
        } else {
            console.log(`Callback received for unknown CheckoutRequestID: ${CheckoutRequestID}`);
        }

        // Safaricom simply needs a 200 OK
        res.status(200).json({ message: "Callback received" });

    } catch (error) {
        console.error("Callback Processing Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

module.exports = {
    generateToken,
    stkPush,
    stkCallback
};
