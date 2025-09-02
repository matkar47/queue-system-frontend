import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  LocalHospital,
  QrCode,
  Download,
  Print,
} from '@mui/icons-material';
import Navbar from '../../components/common/NavBar';
import { useAppSelector } from '../../store/store';
import { referralService, ReferralDTO } from '../../services/referralService';
import QRCode from 'qrcode';

const PatientReferrals: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [referrals, setReferrals] = useState<ReferralDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedReferral, setSelectedReferral] = useState<ReferralDTO | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  useEffect(() => {
    if (user?.id) {
      fetchReferrals();
    }
  }, [user?.id]);

  const fetchReferrals = async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(true);
      const data = await referralService.getByPatient(user.id);
      setReferrals(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load referrals');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'USED': return 'info';
      case 'EXPIRED': return 'error';
      case 'CANCELLED': return 'default';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Active';
      case 'USED': return 'Used';
      case 'EXPIRED': return 'Expired';
      case 'CANCELLED': return 'Cancelled';
      default: return status;
    }
  };

  const handleViewDetails = async (referral: ReferralDTO) => {
    setSelectedReferral(referral);
    
    try {
      const qrData = JSON.stringify({
        type: 'medical_referral',
        code: referral.referenceNumber,
        pesel: referral.patient.pesel,
        timestamp: Date.now(),
        url: `${window.location.origin}/referral/${referral.referenceNumber}`
      });

      const dataUrl = await QRCode.toDataURL(qrData, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      
      setQrCodeUrl(dataUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const handleDownloadQR = () => {
    if (qrCodeUrl && selectedReferral) {
      const link = document.createElement('a');
      link.download = `referral-${selectedReferral.referenceNumber}.png`;
      link.href = qrCodeUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handlePrintReferral = () => {
    if (selectedReferral && qrCodeUrl) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>E-Referral - ${selectedReferral.referenceNumber}</title>
              <style>
                body { 
                  font-family: Arial, sans-serif; 
                  margin: 40px; 
                  color: #333;
                }
                .header { 
                  text-align: center; 
                  margin-bottom: 30px; 
                  border-bottom: 2px solid #1976d2;
                  padding-bottom: 20px;
                }
                .content { 
                  margin-bottom: 30px; 
                }
                .field { 
                  margin-bottom: 15px; 
                }
                .label { 
                  font-weight: bold; 
                  display: inline-block;
                  width: 150px;
                }
                .qr-container { 
                  text-align: center; 
                  margin-top: 30px;
                  border-top: 1px solid #ddd;
                  padding-top: 20px;
                }
                .footer {
                  margin-top: 40px;
                  text-align: center;
                  font-size: 12px;
                  color: #666;
                  border-top: 1px solid #ddd;
                  padding-top: 20px;
                }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>Electronic Medical Referral</h1>
                <h2>Reference: ${selectedReferral.referenceNumber}</h2>
              </div>
              
              <div class="content">
                <div class="field">
                  <span class="label">Patient:</span>
                  ${selectedReferral.patient.firstName} ${selectedReferral.patient.lastName}
                </div>
                
                <div class="field">
                  <span class="label">PESEL:</span>
                  ${selectedReferral.patient.pesel}
                </div>
                
                <div class="field">
                  <span class="label">Issued by:</span>
                  Dr. ${selectedReferral.issuingDoctor.user.firstName} ${selectedReferral.issuingDoctor.user.lastName}
                </div>
                
                <div class="field">
                  <span class="label">Specialization:</span>
                  ${selectedReferral.specialization}
                </div>
                
                <div class="field">
                  <span class="label">Issue Date:</span>
                  ${new Date(selectedReferral.issueDate).toLocaleDateString()}
                </div>
                
                <div class="field">
                  <span class="label">Valid Until:</span>
                  ${new Date(selectedReferral.validUntil).toLocaleDateString()}
                </div>
                
                <div class="field">
                  <span class="label">Reason:</span>
                  <br>
                  ${selectedReferral.reason}
                </div>
              </div>
              
              <div class="qr-container">
                <p><strong>Scan this QR code to verify the referral:</strong></p>
                <img src="${qrCodeUrl}" alt="QR Code" />
                <p><strong>Reference Number: ${selectedReferral.referenceNumber}</strong></p>
                <p><strong>PESEL: ${selectedReferral.patient.pesel}</strong></p>
              </div>
              
              <div class="footer">
                <p>This is an electronic medical referral. Please present this document to your specialist.</p>
                <p>Generated on ${new Date().toLocaleString()}</p>
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  if (!user) return null;

  return (
    <>
      <Navbar />
      <Container maxWidth="lg">
        <Box sx={{ py: 3 }}>
          <Typography variant="h4" gutterBottom>
            My referrals
          </Typography>

          {isLoading && (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
              <CircularProgress size={40} />
              <Typography sx={{ ml: 2 }}>Loading referrals...</Typography>
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {!isLoading && referrals.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <LocalHospital sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No referrals found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You don't have any referrals yet.
              </Typography>
            </Box>
          )}

          {!isLoading && referrals.length > 0 && (
            <Grid container spacing={3}>
              {referrals.map((referral) => (
                <Grid size={{xs: 12, md: 6}} key={referral.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Typography variant="h6" gutterBottom>
                          {referral.specialization}
                        </Typography>
                        <Chip
                          label={getStatusText(referral.status)}
                          color={getStatusColor(referral.status) as any}
                          size="small"
                        />
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Reference Number
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {referral.referenceNumber}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Patient
                          </Typography>
                          <Typography variant="body2">
                            {referral.patient.firstName} {referral.patient.lastName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                            PESEL: {referral.patient.pesel}
                          </Typography>
                        </Box>
                        
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Issued by
                          </Typography>
                          <Typography variant="body2">
                            Dr. {referral.issuingDoctor.user.firstName} {referral.issuingDoctor.user.lastName}
                          </Typography>
                        </Box>
                        
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Valid Until
                          </Typography>
                          <Typography variant="body2">
                            {new Date(referral.validUntil).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Reason
                        </Typography>
                        <Typography variant="body2">
                          {referral.reason.length > 100 
                            ? `${referral.reason.substring(0, 100)}...` 
                            : referral.reason
                          }
                        </Typography>
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      <Box display="flex" gap={1}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<QrCode />}
                          onClick={() => handleViewDetails(referral)}
                        >
                          View Details
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        <Dialog open={!!selectedReferral} onClose={() => setSelectedReferral(null)} maxWidth="sm" fullWidth>
          {selectedReferral && (
            <>
              <DialogTitle>
                <Box display="flex" alignItems="center" gap={1}>
                  <LocalHospital color="primary" />
                  <Typography variant="h6">Referral details</Typography>
                </Box>
              </DialogTitle>
              
              <DialogContent>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" gutterBottom color="primary">
                    {selectedReferral.specialization}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Reference: {selectedReferral.referenceNumber}
                  </Typography>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Patient</Typography>
                    <Typography variant="body1">
                      {selectedReferral.patient.firstName} {selectedReferral.patient.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      PESEL: {selectedReferral.patient.pesel}
                    </Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Status</Typography>
                    <Chip
                      label={getStatusText(selectedReferral.status)}
                      color={getStatusColor(selectedReferral.status) as any}
                      size="small"
                    />
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Issue Date</Typography>
                    <Typography variant="body1">
                      {new Date(selectedReferral.issueDate).toLocaleDateString()}
                    </Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Valid Until</Typography>
                    <Typography variant="body1">
                      {new Date(selectedReferral.validUntil).toLocaleDateString()}
                    </Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Issued by</Typography>
                    <Typography variant="body1">
                      Dr. {selectedReferral.issuingDoctor.user.firstName} {selectedReferral.issuingDoctor.user.lastName}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" color="text.secondary">Reason</Typography>
                  <Typography variant="body1">{selectedReferral.reason}</Typography>
                </Box>

                {qrCodeUrl && (
                  <Box sx={{ textAlign: 'center', mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      QR Code for Verification
                    </Typography>
                    <img 
                      src={qrCodeUrl} 
                      alt="Referral QR Code" 
                      style={{ maxWidth: '200px', height: 'auto', marginBottom: '16px' }}
                    />
                    
                  </Box>
                )}
              </DialogContent>
              
              <DialogActions>
                <Button onClick={() => setSelectedReferral(null)}>Close</Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Container>
    </>
  );
};

export default PatientReferrals;