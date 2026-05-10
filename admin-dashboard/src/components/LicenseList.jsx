import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  CircularProgress,
  Typography,
} from '@mui/material';
import { format } from 'date-fns';
import { licenseApi } from '../api/client';
import { toast } from 'react-toastify';

/**
 * License List Component
 * Displays all licenses in a table with actions
 */
const LicenseList = ({ refreshTrigger }) => {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLicense, setSelectedLicense] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogAction, setDialogAction] = useState(null); // 'suspend', 'resume', 'extend', 'edit'
  const [actionData, setActionData] = useState({});

  useEffect(() => {
    fetchLicenses();
  }, [refreshTrigger]);

  const fetchLicenses = async () => {
    setLoading(true);
    try {
      const response = await licenseApi.getAll();
      setLicenses(response.data.data.licenses || []);
    } catch (error) {
      toast.error('Failed to fetch licenses');
    } finally {
      setLoading(false);
    }
  };

  const handleSuspend = (license) => {
    setSelectedLicense(license);
    setDialogAction('suspend');
    setActionData({ reason: '' });
    setDialogOpen(true);
  };

  const handleResume = (license) => {
    setSelectedLicense(license);
    setDialogAction('resume');
    setActionData({ reason: '' });
    setDialogOpen(true);
  };

  const handleExtend = (license) => {
    setSelectedLicense(license);
    setDialogAction('extend');
    setActionData({ newExpiryDate: '' });
    setDialogOpen(true);
  };

  const handleDelete = async (license) => {
    if (window.confirm(`Are you sure you want to delete license for ${license.clientName}?`)) {
      try {
        await licenseApi.delete(license._id);
        toast.success('License deleted successfully');
        fetchLicenses();
      } catch (error) {
        toast.error('Failed to delete license');
      }
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedLicense(null);
    setDialogAction(null);
  };

  const handleDialogSubmit = async () => {
    try {
      switch (dialogAction) {
        case 'suspend':
          await licenseApi.suspend(selectedLicense._id, actionData.reason);
          toast.success('License suspended');
          break;
        case 'resume':
          await licenseApi.resume(selectedLicense._id, actionData.reason);
          toast.success('License resumed');
          break;
        case 'extend':
          await licenseApi.extend(selectedLicense._id, actionData.newExpiryDate);
          toast.success('License extended');
          break;
        default:
          break;
      }
      handleDialogClose();
      fetchLicenses();
    } catch (error) {
      toast.error(`Failed to ${dialogAction} license`);
    }
  };

  const getStatusChip = (license) => {
    const isValid = license.status === 'Active' && license.invoiceStatus === 'Paid';
    const color = isValid ? 'success' : 'error';
    const label = isValid ? 'Active' : license.status;
    return <Chip label={label} color={color} size="small" variant="outlined" />;
  };

  const getInvoiceChip = (status) => {
    const color = status === 'Paid' ? 'success' : 'warning';
    return <Chip label={status} color={color} size="small" variant="outlined" />;
  };

  const getPlatformChip = (platform) => {
    const colorMap = { MERN: 'info', WordPress: 'secondary', PHP: 'warning' };
    return (
      <Chip label={platform} color={colorMap[platform] || 'default'} size="small" variant="outlined" />
    );
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (licenses.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography color="textSecondary">No licenses found. Create one to get started.</Typography>
      </Paper>
    );
  }

  return (
    <>
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
            <TableRow>
              <TableCell>Client Name</TableCell>
              <TableCell>Domain</TableCell>
              <TableCell>Platform</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Invoice</TableCell>
              <TableCell>Expires</TableCell>
              <TableCell>Last Checked</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {licenses.map((license) => (
              <TableRow key={license._id}>
                <TableCell>{license.clientName}</TableCell>
                <TableCell>{license.domainName}</TableCell>
                <TableCell>{getPlatformChip(license.platform)}</TableCell>
                <TableCell>{getStatusChip(license)}</TableCell>
                <TableCell>{getInvoiceChip(license.invoiceStatus)}</TableCell>
                <TableCell>
                  {license.expiryDate
                    ? format(new Date(license.expiryDate), 'MMM dd, yyyy')
                    : 'No expiry'}
                </TableCell>
                <TableCell>
                  {license.lastChecked
                    ? format(new Date(license.lastChecked), 'MMM dd, yyyy HH:mm')
                    : 'Never'}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {license.status === 'Active' ? (
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => handleSuspend(license)}
                      >
                        Suspend
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        variant="outlined"
                        color="success"
                        onClick={() => handleResume(license)}
                      >
                        Resume
                      </Button>
                    )}
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleExtend(license)}
                    >
                      Extend
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(license)}
                    >
                      Delete
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Action Dialog */}
      <Dialog open={dialogOpen} onClose={handleDialogClose}>
        <DialogTitle>
          {dialogAction === 'suspend' && 'Suspend License'}
          {dialogAction === 'resume' && 'Resume License'}
          {dialogAction === 'extend' && 'Extend License'}
        </DialogTitle>
        <DialogContent sx={{ minWidth: '400px', pt: 2 }}>
          {dialogAction === 'suspend' && (
            <TextField
              fullWidth
              label="Reason for Suspension"
              value={actionData.reason || ''}
              onChange={(e) => setActionData({ reason: e.target.value })}
              multiline
              rows={3}
            />
          )}
          {dialogAction === 'resume' && (
            <TextField
              fullWidth
              label="Reason for Resumption"
              value={actionData.reason || ''}
              onChange={(e) => setActionData({ reason: e.target.value })}
              multiline
              rows={3}
            />
          )}
          {dialogAction === 'extend' && (
            <TextField
              fullWidth
              label="New Expiry Date"
              type="datetime-local"
              value={actionData.newExpiryDate || ''}
              onChange={(e) => setActionData({ newExpiryDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button onClick={handleDialogSubmit} variant="contained" color="primary">
            {dialogAction === 'extend' ? 'Extend' : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default LicenseList;
