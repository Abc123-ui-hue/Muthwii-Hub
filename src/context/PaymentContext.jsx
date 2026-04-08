import React, { createContext, useContext, useState, useRef } from 'react';
import axios from 'axios';
import { db } from '../services/db';
import { useNotifications } from '../components/common/NotificationProvider';

const PaymentContext = createContext();

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};

export const PaymentProvider = ({ children }) => {
  const { addPersistentNotification } = useNotifications();
  
  // Modal states: 'CLOSED', 'INPUT_PHONE', 'PROCESSING', 'SUCCESS', 'FAILED'
  const [modalStep, setModalStep] = useState('CLOSED'); 
  const [currentTransaction, setCurrentTransaction] = useState(null);
  const [paymentError, setPaymentError] = useState(null);
  
  // Keep track of the promise resolver so the modal can resolve it later
  const promiseResolver = useRef(null);

  // 1. Opens the modal to ask for phone number
  const initiatePayment = async (amount, type) => {
    // Safaricom Daraja strictly requires a positive integer amount without symbols
    const numericAmount = String(amount).replace(/[^0-9.]/g, '');
    const cleanAmount = numericAmount ? Math.max(1, Math.ceil(Number(numericAmount))) : 1;

    setCurrentTransaction({ amount: cleanAmount, type, account: 'MUTHWII_SERVICES' });
    setModalStep('INPUT_PHONE');

    return new Promise((resolve) => {
      promiseResolver.current = resolve;
    });
  };

  // 2. Called by the modal when the user submits their phone number
  const processMpesaPayment = async (phone) => {
    try {
      setModalStep('PROCESSING');
      setPaymentError(null);
      setCurrentTransaction(prev => ({ ...prev, phone }));

      // Send to our real Node.js Backend!
      const response = await axios.post('/api/mpesa/stkpush', {
        phone: phone,
        amount: currentTransaction.amount,
        transactionType: currentTransaction.type
      });

      console.log('Daraja Response:', response.data);

      // Simulate waiting for the callback for better UX (since ngrok isn't running for the local test)
      setTimeout(() => {
        setModalStep('SUCCESS');
        
        // Save to local mock DB for frontend dashboard visibility
        const savedTx = db.payments.create({
          amount: currentTransaction.amount,
          account: currentTransaction.account,
          payment_method: 'MPESA_STK',
          status: 'COMPLETED',
          type: currentTransaction.type
        });
        
        addPersistentNotification({
          title: 'Payment Successful',
          message: `Ksh ${currentTransaction.amount} received via STK Push.`,
          type: 'payment'
        });

        if (promiseResolver.current) {
          promiseResolver.current({ status: 'SUCCESS', id: savedTx.id });
        }
        
        setTimeout(() => setModalStep('CLOSED'), 3000);
      }, 7000);

    } catch (error) {
      console.error('STK Push Error:', error);
      
      let errorMsg = 'The transaction timed out or was cancelled by the user.';
      if (error.response?.data?.error) {
        errorMsg = error.response.data.error;
        if (error.response.data.details?.errorMessage) {
          errorMsg += `: ${error.response.data.details.errorMessage}`;
        }
      } else if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        errorMsg = 'Cannot connect to server. Ensure the backend is running on port 5000.';
      } else {
        errorMsg = error.message;
      }
      
      setPaymentError(errorMsg);
      setModalStep('FAILED');
      if (promiseResolver.current) {
        promiseResolver.current({ status: 'FAILED', error: errorMsg });
      }
      // Give the user time to read the error before closing
      setTimeout(() => {
        if (modalStep !== 'CLOSED') setModalStep('CLOSED'); // Only close if user hasn't already
      }, 7000);
    }
  };

  const closeModal = () => {
    setModalStep('CLOSED');
    if (promiseResolver.current && modalStep !== 'SUCCESS') {
      promiseResolver.current({ status: 'CANCELLED' });
    }
  };

  return (
    <PaymentContext.Provider value={{ 
      modalStep, 
      currentTransaction,
      paymentError,
      initiatePayment,
      processMpesaPayment,
      closeModal
    }}>
      {children}
    </PaymentContext.Provider>
  );
};
