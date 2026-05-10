import React, { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Box,
  Paper,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import { licenseApi } from '../api/client';
import { toast } from 'react-toastify';

/**
 * Create License Form Component
 * Allows admin to create a new license
 */
const CreateLicenseForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    clientName: '',
    domainName: '',
    platform: 'MERN',
    invoiceStatus: 'Paid',
    expiryDate: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await licenseApi.create(formData);
      toast.success('License created successfully!');
      
      // Reset form
      setFormData({
        clientName: '',
        domainName: '',
        platform: 'MERN',
        invoiceStatus: 'Paid',
        expiryDate: '',
        notes: '',
      });

      // Callback to refresh license list
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create license';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
      <Typography variant="h5" mb={3}>
        Create New License
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="Client Name"
          name="clientName"
          value={formData.clientName}
          onChange={handleChange}
          required
          fullWidth
          placeholder="e.g., Acme Corp"
        />

        <TextField
          label="Domain Name"
          name="domainName"
          value={formData.domainName}
          onChange={handleChange}
          required
          fullWidth
          placeholder="e.g., acme.com"
          type="url"
        />

        <TextField
          label="Platform"
          name="platform"
          value={formData.platform}
          onChange={handleChange}
          required
          fullWidth
          select
          SelectProps={{ native: true }}
        >
          <option value="MERN">MERN</option>
          <option value="WordPress">WordPress</option>
          <option value="PHP">PHP</option>
        </TextField>

        <TextField
          label="Invoice Status"
          name="invoiceStatus"
          value={formData.invoiceStatus}
          onChange={handleChange}
          fullWidth
          select
          SelectProps={{ native: true }}
        >
          <option value="Paid">Paid</option>
          <option value="Unpaid">Unpaid</option>
        </TextField>

        <TextField
          label="Expiry Date (Optional)"
          name="expiryDate"
          value={formData.expiryDate}
          onChange={handleChange}
          type="datetime-local"
          fullWidth
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          label="Notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          fullWidth
          multiline
          rows={3}
          placeholder="Add any notes here..."
        />

        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={loading}
          sx={{ alignSelf: 'flex-start' }}
        >
          {loading ? <CircularProgress size={24} /> : 'Create License'}
        </Button>
      </Box>
    </Paper>
  );
};

export default CreateLicenseForm;
