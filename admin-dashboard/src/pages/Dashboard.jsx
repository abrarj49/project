import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
} from '@mui/material';
import { adminApi, licenseApi } from '../api/client';
import CreateLicenseForm from '../components/CreateLicenseForm';
import LicenseList from '../components/LicenseList';
import { toast } from 'react-toastify';

/**
 * Main Dashboard Page
 * Shows statistics and license management
 */
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [filters, setFilters] = useState({
    status: '',
    platform: '',
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await licenseApi.getStats();
      setStats(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
    fetchStats();
  };

  const handleTriggerExpiryCheck = async () => {
    try {
      await adminApi.triggerExpiryCheck();
      toast.success('Expiry check triggered');
      handleRefresh();
    } catch (error) {
      toast.error('Failed to trigger expiry check');
    }
  };

  if (loading && !stats) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          License Management Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={handleRefresh}>
            Refresh
          </Button>
          <Button variant="contained" color="info" onClick={handleTriggerExpiryCheck}>
            Check Expiry
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      {stats && (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="textSecondary" gutterBottom>
                Total Licenses
              </Typography>
              <Typography variant="h5">{stats.totalLicenses}</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="textSecondary" gutterBottom>
                Active Licenses
              </Typography>
              <Typography variant="h5" color="success.main">
                {stats.activeLicenses}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="textSecondary" gutterBottom>
                Suspended
              </Typography>
              <Typography variant="h5" color="error.main">
                {stats.suspendedLicenses}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="textSecondary" gutterBottom>
                Expiring Soon
              </Typography>
              <Typography variant="h5" color="warning.main">
                {stats.expiringLicenses}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Create License Form */}
      <CreateLicenseForm onSuccess={handleRefresh} />

      {/* License List */}
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        All Licenses
      </Typography>
      <LicenseList refreshTrigger={refreshTrigger} />
    </Container>
  );
};

export default Dashboard;
