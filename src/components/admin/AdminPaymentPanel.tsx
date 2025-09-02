import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getAppointmentsByStatus, confirmAppointmentPayment } from '../../store/slices/appointmentSlice';
import { AppointmentStatusEnum, AppointmentDTO } from '../../types';
import axios from '../../utils/axiosConfig';

const AdminPaymentPanel: React.FC = () => {
  const dispatch = useAppDispatch();
  const { appointments, isLoading } = useAppSelector(state => state.appointment);
  const [approving, setApproving] = useState<number | null>(null);

  useEffect(() => {
    dispatch(getAppointmentsByStatus(AppointmentStatusEnum.PAYMENT_PENDING));
  }, [dispatch]);

  const handleApproveOfflinePayment = async (appointment: AppointmentDTO) => {
    setApproving(appointment.id);
    
    try {
      const paymentsResponse = await axios.get(`/api/payments/appointment/${appointment.id}`);
      const payments = paymentsResponse.data;
      
      if (payments.length === 0) {
        alert('No payment found for this appointment');
        return;
      }

      const paymentId = payments[0].id;

      await axios.post(`/api/payments/${paymentId}/approve-offline`);

      await dispatch(confirmAppointmentPayment({
        appointmentId: appointment.id,
        paymentId: paymentId
      })).unwrap();

      dispatch(getAppointmentsByStatus(AppointmentStatusEnum.PAYMENT_PENDING));

      alert('Payment approved successfully!');
    } catch (error) {
      console.error('Error approving payment:', error);
      alert('Failed to approve payment');
    } finally {
      setApproving(null);
    }
  };

  const styles = {
    container: {
      padding: '20px',
      maxWidth: '1000px',
      margin: '0 auto'
    },
    title: {
      fontSize: '24px',
      fontWeight: 'bold',
      marginBottom: '20px',
      color: '#333'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse' as const,
      backgroundColor: 'white',
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    th: {
      backgroundColor: '#f5f5f5',
      padding: '12px',
      textAlign: 'left' as const,
      borderBottom: '2px solid #ddd',
      fontWeight: 'bold'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid #eee'
    },
    button: {
      backgroundColor: '#4caf50',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '14px'
    },
    disabledButton: {
      backgroundColor: '#ccc',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '4px',
      cursor: 'not-allowed',
      fontSize: '14px'
    },
    status: {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: 'bold',
      backgroundColor: '#fff3e0',
      color: '#f57c00',
      display: 'inline-block'
    },
    loading: {
      textAlign: 'center' as const,
      padding: '40px',
      color: '#666'
    },
    empty: {
      textAlign: 'center' as const,
      padding: '40px',
      color: '#666',
      fontStyle: 'italic' as const
    }
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading appointments...</div>
      </div>
    );
  }

  const pendingPayments = appointments.filter(apt => 
    apt.status === AppointmentStatusEnum.PAYMENT_PENDING
  );

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Admin payment panel</h2>
      
      {pendingPayments.length === 0 ? (
        <div style={styles.empty}>
          No appointments waiting for payment approval
        </div>
      ) : (
        <table style={styles.table}>
  <thead>
    <tr>
      <th style={styles.th}>Patient</th>
      <th style={styles.th}>Doctor</th>
      <th style={styles.th}>Date & Time</th>
      <th style={styles.th}>Amount</th>
      <th style={styles.th}>Status</th>
      <th style={styles.th}>Action</th>
    </tr>
  </thead>
  <tbody>
    {pendingPayments.map((appointment) => (
      <tr key={appointment.id}>
        <td style={styles.td}>
          {appointment.patient.firstName} {appointment.patient.lastName}
          <br />
          <small style={{ color: '#666' }}>#{appointment.id}</small>
        </td>
        <td style={styles.td}>
          Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
          {appointment.doctor.officeNumber && (
            <>
              <br />
              <small style={{ color: '#666' }}>Office {appointment.doctor.officeNumber}</small>
            </>
          )}
        </td>
        <td style={styles.td}>
          {appointment.appointmentDate}
          <br />
          {appointment.appointmentTime}
        </td>
        <td style={styles.td}>
          {appointment.price}PLN
        </td>
        <td style={styles.td}>
          <span style={styles.status}>
            WAITING FOR PAYMENT
          </span>
        </td>
        <td style={styles.td}>
          <button
            style={approving === appointment.id ? styles.disabledButton : styles.button}
            onClick={() => handleApproveOfflinePayment(appointment)}
            disabled={approving === appointment.id}
          >
            {approving === appointment.id ? 'Approving...' : 'Approve Offline Payment'}
          </button>
        </td>
      </tr>
    ))}
  </tbody>
</table>
      )}
    </div>
  );
};

export default AdminPaymentPanel;