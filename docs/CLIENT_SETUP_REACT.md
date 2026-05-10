# React/MERN Client Integration

Complete guide to integrate license verification in React applications.

## Installation

### 1. Copy Integration Files

Copy these files to your React project:
- `client-integrations/react/LicenseProvider.jsx` → `src/providers/LicenseProvider.jsx`
- `client-integrations/react/useLicense.js` → `src/hooks/useLicense.js`

### 2. Install Dependencies (if not already installed)

```bash
npm install react react-dom
```

## Setup

### Step 1: Create Configuration

Create a config file `src/config/licensing.js`:

```javascript
export const LICENSING_CONFIG = {
  domainName: process.env.REACT_APP_DOMAIN || 'example.com',
  licenseKey: process.env.REACT_APP_LICENSE_KEY || '',
  apiUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  cacheDuration: 30 * 60 * 1000, // 30 minutes
};
```

### Step 2: Create .env File

In your project root, create `.env.local`:

```env
REACT_APP_DOMAIN=yourdomain.com
REACT_APP_LICENSE_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
REACT_APP_API_URL=https://your-licensing-server.com
```

### Step 3: Wrap Your App

In your main entry point (e.g., `src/main.jsx` or `src/index.jsx`):

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import LicenseProvider from './providers/LicenseProvider';
import { LICENSING_CONFIG } from './config/licensing';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LicenseProvider
      domainName={LICENSING_CONFIG.domainName}
      licenseKey={LICENSING_CONFIG.licenseKey}
      apiUrl={LICENSING_CONFIG.apiUrl}
      cacheDuration={LICENSING_CONFIG.cacheDuration}
    >
      <App />
    </LicenseProvider>
  </React.StrictMode>
);
```

## Usage

### Access License Status

Use the `useLicense` hook in any component:

```jsx
import { useLicense } from '../hooks/useLicense';

function Dashboard() {
  const { status, error, isLoading } = useLicense();

  if (isLoading) {
    return <div>Verifying license...</div>;
  }

  if (error) {
    return <div>License verification error: {error}</div>;
  }

  if (status !== 'active') {
    return <div>License is not active</div>;
  }

  return <div>Welcome to your dashboard!</div>;
}
```

### Custom Maintenance Screen

Pass a custom component to LicenseProvider:

```jsx
function CustomMaintenanceScreen({ error }) {
  return (
    <div className="custom-maintenance">
      <h1>We're Down for Maintenance</h1>
      <p>Expected time: 2 hours</p>
      <p>Support: support@company.com</p>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

<LicenseProvider
  {...config}
  fallbackComponent={CustomMaintenanceScreen}
>
  <App />
</LicenseProvider>
```

### Error Callback

Handle errors with a custom callback:

```jsx
<LicenseProvider
  {...config}
  onError={(error) => {
    console.error('License error:', error);
    // Send to error tracking service
    Sentry.captureException(error);
  }}
>
  <App />
</LicenseProvider>
```

## Advanced Usage

### Protected Routes

```jsx
import { useLicense } from '../hooks/useLicense';

function ProtectedRoute({ children }) {
  const { status } = useLicense();

  if (status !== 'active') {
    return <Redirect to="/maintenance" />;
  }

  return children;
}

// Usage:
<Routes>
  <Route
    path="/dashboard"
    element={
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    }
  />
</Routes>
```

### Conditional Features

```jsx
function Features() {
  const { status } = useLicense();

  return (
    <div>
      <h1>My Features</h1>
      
      {status === 'active' && (
        <>
          <PremiumFeature1 />
          <PremiumFeature2 />
        </>
      )}
      
      {status !== 'active' && (
        <p>Features are disabled. Please contact support.</p>
      )}
    </div>
  );
}
```

### Cache Management

The LicenseProvider automatically caches to sessionStorage for 30 minutes.

To manually clear cache:

```javascript
sessionStorage.removeItem('license_status_cache');
```

To check cache:

```javascript
const cached = sessionStorage.getItem('license_status_cache');
console.log(JSON.parse(cached));
// Output: { status: 'active', timestamp: 1620000000000 }
```

## Environment Variables

| Variable | Required | Default | Example |
|----------|----------|---------|---------|
| REACT_APP_DOMAIN | Yes | 'example.com' | yourdomain.com |
| REACT_APP_LICENSE_KEY | Yes | '' | xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx |
| REACT_APP_API_URL | No | http://localhost:5000 | https://api.licensing.com |

## Styling Maintenance Screen

The default maintenance screen has built-in styles. To customize:

```jsx
const customStyles = {
  container: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
  },
  title: {
    fontSize: '48px',
  },
  message: {
    fontSize: '20px',
  },
};

// Apply in fallback component
```

## Testing

### Test Active License

```jsx
// Mock with active status
sessionStorage.setItem(
  'license_status_cache',
  JSON.stringify({
    status: 'active',
    timestamp: Date.now(),
  })
);
```

### Test Suspended License

```jsx
// Clear cache to force API call
sessionStorage.removeItem('license_status_cache');

// Or set suspended in cache
sessionStorage.setItem(
  'license_status_cache',
  JSON.stringify({
    status: 'suspended',
    timestamp: Date.now(),
  })
);
```

### Mock API Response

```jsx
// Mock fetch for testing
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({
      status: 'active',
      message: 'License is active',
    }),
  })
);
```

## Troubleshooting

### License verification always fails

1. **Check domain name**: Must match exactly (case-insensitive)
   ```javascript
   // Example: if API is called with "example.com", client must use "example.com"
   ```

2. **Verify license key**: Must match exactly (case-sensitive)
   ```javascript
   // Get from admin dashboard or API response
   ```

3. **Check API URL**: Must be accessible from client
   ```bash
   curl https://your-api-url/health
   ```

4. **Enable CORS**: Verify backend allows your domain
   ```javascript
   // Should return CORS headers
   ```

### Maintenance screen shows on every page load

**Cause**: Cache not working or API always returning suspended

**Solutions**:
1. Check `sessionStorage`: `sessionStorage.getItem('license_status_cache')`
2. Check browser console for errors
3. Verify API is returning correct status
4. Check cache expiry: 30 minutes by default

### Session persists across page reloads

**Expected behavior** - `sessionStorage` persists while browser tab is open.

To test new status:
1. Close browser tab completely, or
2. Manual cache clear: `sessionStorage.removeItem('license_status_cache')`

### API timeout

**Solutions**:
1. Check network tab in DevTools
2. Increase timeout: Set `cacheDuration` to larger value
3. Verify API server is running and reachable
4. Check firewall allows outbound requests

## Production Checklist

- ✅ Use HTTPS for API URL
- ✅ Store license key securely (environment variable)
- ✅ Don't expose license key in client-side code
- ✅ Test license verification before deployment
- ✅ Monitor error logs for API failures
- ✅ Setup error boundary around LicenseProvider
- ✅ Cache is automatically managed
- ✅ Setup monitoring/alerts for 503 responses

## Security Notes

1. **License Key**: Treat as sensitive. Use environment variables.
2. **Domain Matching**: Ensure domainName matches where app is hosted.
3. **HTTPS**: Always use HTTPS for API calls in production.
4. **Caching**: Prevents excessive API calls and improves performance.
5. **Fallback**: On API error, app loads normally (graceful degradation).

## Examples

### Full Integration Example

```jsx
// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import LicenseProvider from './providers/LicenseProvider';

function MaintenanceScreen() {
  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h1>🔒 System Under Maintenance</h1>
      <p>We're performing scheduled maintenance.</p>
      <p>Please try again later or contact support@company.com</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LicenseProvider
      domainName={import.meta.env.REACT_APP_DOMAIN}
      licenseKey={import.meta.env.REACT_APP_LICENSE_KEY}
      apiUrl={import.meta.env.REACT_APP_API_URL}
      fallbackComponent={MaintenanceScreen}
      onError={(error) => {
        console.error('Licensing error:', error);
      }}
    >
      <App />
    </LicenseProvider>
  </React.StrictMode>
);
```

---

## Support

- Check [API_REFERENCE.md](../API_REFERENCE.md) for verification endpoint details
- Review [INTEGRATION_EXAMPLE.js](../../client-integrations/react/INTEGRATION_EXAMPLE.js) for more examples
- Check browser DevTools console for detailed error messages

---

**Last Updated**: May 2026
