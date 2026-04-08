import React, { useState } from 'react';
import { usePayment } from '../../context/PaymentContext';
import { CheckCircle, X, Smartphone, ShieldCheck, ArrowRight } from 'lucide-react';
import './MpesaModal.css';

const MpesaModal = () => {
  const { modalStep, currentTransaction, paymentError, processMpesaPayment, closeModal } = usePayment();
  const [phone, setPhone] = useState('');

  if (modalStep === 'CLOSED') return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (phone.length >= 9) {
      processMpesaPayment(phone);
    }
  };

  return (
    <div className="mpesa-modal-overlay">
      <div className="mpesa-modal glass animate-scale-in">
        <button className="close-modal-btn" onClick={closeModal}><X size={20} /></button>
        
        <div className="mpesa-header">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/M-PESA_LOGO-01.svg/1200px-M-PESA_LOGO-01.svg.png" alt="M-Pesa" className="mpesa-logo" />
          <div className="mpesa-amount">
            <span className="currency">KSH</span>
            <span className="value">{currentTransaction?.amount || '0'}</span>
          </div>
        </div>

        <div className="mpesa-body">
          {modalStep === 'INPUT_PHONE' && (
            <div className="payment-input animate-fade-in">
              <h3>Enter M-Pesa Number</h3>
              <p className="mpesa-subtitle">Enter the Safaricom number you will pay with.</p>
              
              <form onSubmit={handleSubmit} className="mpesa-form">
                <div className="input-group">
                  <Smartphone size={20} className="input-icon" />
                  <input 
                    type="tel" 
                    placeholder="e.g. 0712345678 or 2547..." 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <button type="submit" className="mpesa-submit-btn" disabled={phone.length < 9}>
                  Send STK Prompt <ArrowRight size={18} />
                </button>
              </form>
              
              <div className="safety-badge">
                <ShieldCheck size={14} /> Secured by Safaricom Daraja API
              </div>
            </div>
          )}

          {modalStep === 'PROCESSING' && (
            <div className="payment-pending animate-fade-in">
              <div className="phone-icon-container">
                <Smartphone size={48} className="phone-icon bounce" />
                <div className="custom-loader"></div>
              </div>
              <h3>Prompt Sent to {currentTransaction?.phone}</h3>
              <p>Please check your phone and enter your <strong>M-Pesa PIN</strong> to complete the transaction.</p>
              <div className="safety-badge">
                <ShieldCheck size={14} /> Waiting for confirmation...
              </div>
            </div>
          )}

          {modalStep === 'SUCCESS' && (
            <div className="payment-success animate-scale-in">
              <CheckCircle size={72} color="#10b981" />
              <h3>Payment Successful</h3>
              <p>Your transaction was verified successfully. Thank you!</p>
            </div>
          )}

          {modalStep === 'FAILED' && (
            <div className="payment-failed animate-scale-in">
              <X size={72} color="#ef4444" />
              <h3>Payment Failed</h3>
              <p>{paymentError || 'The transaction timed out or was cancelled by the user. Please try again.'}</p>
            </div>
          )}
        </div>

        <div className="mpesa-footer">
          <p>Muthwii Hub Secure Checkout</p>
        </div>
      </div>
    </div>
  );
};

export default MpesaModal;
