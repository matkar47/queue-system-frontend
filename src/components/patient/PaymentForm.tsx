import React, { useState, useEffect } from 'react';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
  CardElementProps
} from '@stripe/react-stripe-js';
import { useAppDispatch } from '../../store/store';
import { confirmAppointmentPayment } from '../../store/slices/appointmentSlice';
import { AppointmentWithWaitTimeDTO } from '../../types';
import axios from '../../utils/axiosConfig';

const stripePromise = loadStripe('pk_test_51S10A20yiQ1txvuKPSrMUlvemYHuzDD9uYhQRSFimgdNVss35034YvKO9g35FvjxaJ8INTJ5i5UTiH1DMHlmwpxV00rZU9X4iR');

interface PaymentFormProps {
  appointmentData: AppointmentWithWaitTimeDTO;
  onPaymentSuccess: () => void;
  onPaymentError: (error: string) => void;
}

const PaymentFormContent: React.FC<PaymentFormProps> = ({
  appointmentData,
  onPaymentSuccess,
  onPaymentError
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const dispatch = useAppDispatch();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentId, setPaymentId] = useState<number | null>(null);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [paymentError, setPaymentError] = useState<string>('');
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const fetchOrCreatePayment = async () => {
      try {
        console.log('Fetching payment for appointment:', appointmentData.appointment.id);
        setIsInitializing(true);
        
        const response = await axios.get(`/api/payments/appointment/${appointmentData.appointment.id}`);
        const payments = response.data;
        
        if (payments.length > 0 && payments[0].status === 'COMPLETED') {
          setPaymentError('Payment already completed');
          onPaymentError('Payment already completed');
          return;
        }
        
        if (payments.length > 0 && payments[0].status === 'PENDING') {
          setPaymentId(payments[0].id);
          console.log('Found existing pending payment:', payments[0].id);
          
          const createResponse = await axios.post('/api/payments/create-intent', {
            appointmentId: appointmentData.appointment.id
          });
          setClientSecret(createResponse.data.clientSecret);
        } else {
          console.log('Creating new payment...');
          const createResponse = await axios.post('/api/payments/create-intent', {
            appointmentId: appointmentData.appointment.id
          });
          setPaymentId(createResponse.data.paymentId);
          setClientSecret(createResponse.data.clientSecret);
          console.log('Created new payment:', createResponse.data.paymentId);
        }
      } catch (err: any) {
        console.error('Error handling payment:', err);
        const errorMsg = err.response?.data?.message || err.message || 'Failed to initialize payment';
        setPaymentError(errorMsg);
        onPaymentError(errorMsg);
      } finally {
        setIsInitializing(false);
      }
    };

    fetchOrCreatePayment();
  }, [appointmentData.appointment.id, onPaymentError]);

  const handlePayment = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements || !paymentId || !clientSecret) {
      onPaymentError('Payment system not ready');
      return;
    }

    if (clientSecret === 'completed') {
      onPaymentError('Payment already completed');
      return;
    }

    setIsProcessing(true);
    setPaymentError('');

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setPaymentError('Card element not found');
      setIsProcessing(false);
      return;
    }

    try {
      console.log('Confirming payment with Stripe...');

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: `${appointmentData.appointment.patient.firstName} ${appointmentData.appointment.patient.lastName}`,
            email: appointmentData.appointment.patient.email,
          },
        }
      });

      if (error) {
        console.error('Stripe payment failed:', error);
        let errorMessage = 'Payment failed';
        
        if (error.type === 'card_error' || error.type === 'validation_error') {
          errorMessage = error.message || 'Card error occurred';
        } else if (error.type === 'invalid_request_error') {
          errorMessage = 'Invalid payment request';
        }
        
        setPaymentError(errorMessage);
        onPaymentError(errorMessage);
      } else if (paymentIntent?.status === 'succeeded') {
        console.log('Payment succeeded in Stripe:', paymentIntent.id);
        
        try {
          await dispatch(confirmAppointmentPayment({
            appointmentId: appointmentData.appointment.id,
            paymentId: paymentId
          })).unwrap();
          
          console.log('Appointment payment confirmed successfully');
          onPaymentSuccess();
        } catch (confirmError: any) {
          console.error('Failed to confirm payment in backend:', confirmError);
          setPaymentError('Payment succeeded but failed to update appointment. Please contact support.');
          onPaymentError('Payment succeeded but failed to update appointment');
        }
      } else {
        console.log('Payment requires additional action:', paymentIntent?.status);
        setPaymentError('Payment requires additional action');
        onPaymentError('Payment requires additional action');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      const errorMessage = error.message || 'Unexpected payment error';
      setPaymentError(errorMessage);
      onPaymentError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const cardElementOptions: CardElementProps['options'] = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
        iconColor: '#666EE8',
        fontWeight: '500',
        fontFamily: 'Roboto, Open Sans, Segoe UI, sans-serif',
      },
      invalid: {
        color: '#9e2146',
        iconColor: '#fa755a'
      }
    },
    hidePostalCode: true,
  };

  const styles = {
    card: {
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '20px',
      marginTop: '16px',
      backgroundColor: '#f9f9f9'
    },
    title: {
      fontSize: '18px',
      fontWeight: 'bold',
      marginBottom: '16px'
    },
    alert: {
      padding: '12px',
      backgroundColor: '#e3f2fd',
      border: '1px solid #2196f3',
      borderRadius: '4px',
      marginBottom: '16px'
    },
    errorAlert: {
      padding: '12px',
      backgroundColor: '#ffebee',
      border: '1px solid #f44336',
      borderRadius: '4px',
      marginBottom: '16px',
      color: '#d32f2f'
    },
    successAlert: {
      padding: '12px',
      backgroundColor: '#e8f5e8',
      border: '1px solid #4caf50',
      borderRadius: '4px',
      marginBottom: '16px',
      color: '#2e7d32'
    },
    cardElement: {
      padding: '16px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      backgroundColor: 'white',
      marginBottom: '16px',
      transition: 'border-color 0.2s',
    },
    cardElementFocused: {
      borderColor: '#2196f3',
      boxShadow: '0 0 0 2px rgba(33, 150, 243, 0.2)'
    },
    button: {
      width: '100%',
      padding: '16px',
      backgroundColor: isProcessing || !stripe || !clientSecret ? '#ccc' : '#2196f3',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      fontSize: '16px',
      fontWeight: 'bold',
      cursor: isProcessing || !stripe || !clientSecret ? 'not-allowed' : 'pointer',
      marginTop: '16px',
      transition: 'background-color 0.2s'
    },
    loadingSpinner: {
      display: 'inline-block',
      marginRight: '8px',
      animation: 'spin 1s linear infinite'
    }
  };

  if (isInitializing) {
    return (
      <div style={styles.card}>
        <div style={styles.title}>Initializing Payment...</div>
        <div>Please wait while we prepare your payment...</div>
      </div>
    );
  }

  if (!paymentId || !clientSecret) {
    return (
      <div style={styles.card}>
        <div style={styles.title}>Payment Error</div>
        <div style={styles.errorAlert}>
          Unable to initialize payment. Please try again or contact support.
        </div>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.title}>Complete Payment</div>
      
      <div style={styles.alert}>
        <strong>Amount to pay: {appointmentData.paymentAmount} PLN</strong>
        <br />
        <small>Payment ID: {paymentId}</small>
      </div>

      {paymentError && (
        <div style={styles.errorAlert}>
          <strong>Payment Error:</strong> {paymentError}
        </div>
      )}

      <form onSubmit={handlePayment}>
        <div style={styles.cardElement}>
          <CardElement 
            options={cardElementOptions}
            onChange={(event) => {
              if (event.error) {
                setPaymentError(event.error.message || 'Card validation error');
              } else {
                setPaymentError('');
              }
            }}
          />
        </div>

        <button
          type="submit"
          style={styles.button}
          disabled={isProcessing || !stripe || !clientSecret}
        >
          {isProcessing ? (
            <>
              Processing Payment...
            </>
          ) : (
            `Pay ${appointmentData.paymentAmount} PLN`
          )}
        </button>
      </form>

      <div style={{ marginTop: '12px', fontSize: '12px' }}>
        <strong>Test Cards:</strong>
        <br />
        Success: 4242 4242 4242 4242
        <br />
        Declined: 4000 0000 0000 0002
      </div>
    </div>
  );
};

const PaymentForm: React.FC<PaymentFormProps> = (props) => {
  const options: StripeElementsOptions = {
    appearance: {
      theme: 'stripe',
      variables: {
        colorPrimary: '#2196f3',
        colorBackground: '#ffffff',
        colorText: '#30313d',
        colorDanger: '#df1b41',
        fontFamily: 'Ideal Sans, system-ui, sans-serif',
        spacingUnit: '2px',
        borderRadius: '4px',
      }
    }
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <PaymentFormContent {...props} />
    </Elements>
  );
};

export default PaymentForm;