/**
 * React Integration Example
 * 
 * This file shows how to integrate the LicenseProvider in a React application
 */

import React from 'react';
import LicenseProvider from './LicenseProvider';

/**
 * Example: Wrapping your React app with LicenseProvider
 * 
 * In your main App.js or index.js:
 */
export function AppWithLicensing() {
  return (
    <LicenseProvider
      // Required: Your domain name
      domainName={process.env.REACT_APP_DOMAIN || 'example.com'}
      
      // Required: Your license key (store securely, consider fetching from backend)
      licenseKey={process.env.REACT_APP_LICENSE_KEY || 'your-license-key'}
      
      // Optional: Backend API URL (default: http://localhost:5000)
      apiUrl={process.env.REACT_APP_API_URL || 'http://localhost:5000'}
      
      // Optional: Custom cache duration in milliseconds (default: 30 minutes)
      cacheDuration={1800000}
      
      // Optional: Custom fallback component
      fallbackComponent={CustomMaintenanceScreen}
      
      // Optional: Error callback
      onError={(error) => console.error('License error:', error)}
    >
      {/* Your app components here */}
      <YourMainApp />
    </LicenseProvider>
  );
}

/**
 * Example: Custom Maintenance Screen Component
 */
function CustomMaintenanceScreen({ error }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#1a1a1a',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h1>🔐 Maintenance Mode</h1>
        <p>Your application is currently unavailable.</p>
        <p>Please contact support@example.com</p>
        {error && <p style={{ color: '#ff6b6b', fontSize: '12px' }}>({error})</p>}
      </div>
    </div>
  );
}

/**
 * Example: Component using useLicense hook
 */
import { useLicense } from './useLicense';

function YourMainApp() {
  return (
    <div>
      <Header />
      <MainContent />
      <Footer />
    </div>
  );
}

function Header() {
  const { status } = useLicense();
  
  return (
    <header style={{
      padding: '20px',
      borderBottom: status === 'active' ? '2px solid green' : '2px solid red'
    }}>
      <h1>My MERN App</h1>
      <p>License Status: {status}</p>
    </header>
  );
}

function MainContent() {
  const { status } = useLicense();
  
  if (status !== 'active') {
    return <p>Waiting for license verification...</p>;
  }
  
  return <p>Welcome to your app!</p>;
}

function Footer() {
  return <footer>© 2024 Your Company</footer>;
}

/**
 * Environment Variables (.env.local)
 * 
 * REACT_APP_DOMAIN=example.com
 * REACT_APP_LICENSE_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
 * REACT_APP_API_URL=http://localhost:5000
 */
