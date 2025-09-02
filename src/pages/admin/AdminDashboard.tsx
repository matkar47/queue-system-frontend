import React from 'react';
import { Typography } from '@mui/material';
import Navbar from '../../components/common/NavBar';
import AdminPaymentPanel from '../../components/admin/AdminPaymentPanel';

const AdminDashboard: React.FC = () => {
  return (
    <>
      <Navbar />
      <div className="p-4">
        <Typography variant="h4">Admin Dashboard</Typography>
        <AdminPaymentPanel />
      </div>
    </>
  );
};

export default AdminDashboard;
