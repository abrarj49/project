import React, { createContext, useContext, useEffect, useState } from 'react';

/**
 * LicenseContext
 * Provides license status throughout the application
 */
const LicenseContext = createContext(null);

/**
 * LicenseProvider Component
 * 
 * Wraps your React application and handles license verification
 * 
 * Usage:
 * <LicenseProvider 
 *   domainName="example.com" 
 *   licenseKey="xxxxx-xxxxx-xxxxx"
 *   apiUrl="http://localhost:5000"
 * >
 *   <App />
 * </LicenseProvider>
 * 
 * Features:
 * - Verifies license on mount
 * - Caches result in sessionStorage for 30 minutes
 * - Renders MaintenanceScreen if license is suspended
 * - Provides useLicense() hook for components
 */
export const LicenseProvider = ({
  children,
  domainName,
  licenseKey,
  apiUrl = 'http://localhost:5000',
  fallbackComponent: FallbackComponent = null,
  cacheDuration = 1800000, // 30 minutes in milliseconds
  onError = null,
}) => {
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyLicense = async () => {
      try {
        // Check cache first
        const cached = sessionStorage.getItem('license_status_cache');
        if (cached) {
          const { status: cachedStatus, timestamp } = JSON.parse(cached);
          const age = Date.now() - timestamp;

          if (age < cacheDuration) {
            setStatus(cachedStatus);
            setIsLoading(false);
            return;
          }
        }

        // If cache expired or doesn't exist, fetch from API
        const response = await fetch(`${apiUrl}/api/v1/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            domainName,
            licenseKey,
          }),
        });

        if (!response.ok) {
          throw new Error(`Verification failed with status ${response.status}`);
        }

        const data = await response.json();
        const verificationStatus = data.status === 'active' ? 'active' : 'suspended';

        // Cache the result
        sessionStorage.setItem(
          'license_status_cache',
          JSON.stringify({
            status: verificationStatus,
            timestamp: Date.now(),
          })
        );

        setStatus(verificationStatus);
      } catch (err) {
        const errorMsg = err.message || 'Failed to verify license';
        setError(errorMsg);
        if (onError) {
          onError(errorMsg);
        }

        // On error, allow access by default (graceful degradation)
        // You can change this to 'suspended' if you prefer to block access on error
        setStatus('active');
      } finally {
        setIsLoading(false);
      }
    };

    verifyLicense();
  }, [domainName, licenseKey, apiUrl, cacheDuration, onError]);

  // If license is suspended, show maintenance screen
  if (status === 'suspended' && !isLoading) {
    return FallbackComponent ? (
      <FallbackComponent error={error} />
    ) : (
      <MaintenanceScreen error={error} />
    );
  }

  // Show loading state if needed
  if (isLoading) {
    return <LoadingScreen />;
  }

  // License is active, render children
  return (
    <LicenseContext.Provider value={{ status, error, isLoading }}>
      {children}
    </LicenseContext.Provider>
  );
};

/**
 * useLicense Hook
 * Use this in components to access license status
 * 
 * Usage:
 * const { status, error } = useLicense();
 */
export const useLicense = () => {
  const context = useContext(LicenseContext);
  if (!context) {
    throw new Error('useLicense must be used within LicenseProvider');
  }
  return context;
};

/**
 * Default Maintenance Screen Component
 * Displays when license is suspended
 */
const MaintenanceScreen = ({ error }) => (
  <div style={maintenanceScreenStyles.container}>
    <div style={maintenanceScreenStyles.content}>
      <h1 style={maintenanceScreenStyles.title}>🔒 System Maintenance</h1>
      <p style={maintenanceScreenStyles.message}>
        Your system is currently under maintenance or your license has been suspended.
      </p>
      <p style={maintenanceScreenStyles.submessage}>
        Please contact your developer for more information.
      </p>
      {error && (
        <p style={maintenanceScreenStyles.error}>
          Error: {error}
        </p>
      )}
    </div>
  </div>
);

/**
 * Loading Screen Component
 * Displays while license is being verified
 */
const LoadingScreen = () => (
  <div style={maintenanceScreenStyles.container}>
    <div style={maintenanceScreenStyles.content}>
      <h1 style={maintenanceScreenStyles.title}>Verifying License...</h1>
      <div style={maintenanceScreenStyles.spinner} />
    </div>
  </div>
);

/**
 * Styles for maintenance screen
 */
const maintenanceScreenStyles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    fontFamily: 'Arial, sans-serif',
    margin: 0,
    padding: 0,
  },
  content: {
    textAlign: 'center',
    padding: '40px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    maxWidth: '500px',
  },
  title: {
    fontSize: '32px',
    color: '#333',
    marginBottom: '20px',
  },
  message: {
    fontSize: '18px',
    color: '#666',
    marginBottom: '10px',
    lineHeight: '1.5',
  },
  submessage: {
    fontSize: '16px',
    color: '#999',
    marginBottom: '20px',
  },
  error: {
    fontSize: '14px',
    color: '#d32f2f',
    marginTop: '20px',
    padding: '10px',
    backgroundColor: '#ffebee',
    borderRadius: '4px',
  },
  spinner: {
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #3498db',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    animation: 'spin 1s linear infinite',
    margin: '20px auto',
  },
};

// Add CSS animation for spinner
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default LicenseProvider;
