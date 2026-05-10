# Centralized Software Licensing System

A production-ready, unified licensing server for protecting MERN, WordPress, and PHP applications. Manage licenses, handle unpaid invoices, and gracefully suspend applications with a single backend system.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Client Integrations](#client-integrations)
- [API Documentation](#api-documentation)
- [Admin Dashboard](#admin-dashboard)

## 🎯 Features

✅ **Unified Backend**: Single Node.js/Express server for all platforms  
✅ **Multi-Platform Support**: MERN, WordPress, PHP  
✅ **License Management**: Create, suspend, resume, extend licenses  
✅ **Automatic Expiry**: Cron job to auto-suspend expired licenses  
✅ **Invoice Integration**: Auto-suspend on unpaid invoices  
✅ **Client Caching**: Minimize API calls with intelligent caching  
✅ **Admin Dashboard**: Beautiful React UI for license management  
✅ **Rate Limiting**: Protection against API abuse  
✅ **Security**: API key authentication, HMAC signing support  
✅ **Production Logging**: Comprehensive error tracking with Winston  

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│   Centralized Licensing Backend             │
│   (Node.js + Express + MongoDB)             │
│   - License verification                    │
│   - CRUD operations                         │
│   - Automatic expiry checks                 │
└─────────────────────────────────────────────┘
        ↓           ↓           ↓
     ┌──────┐  ┌──────────┐  ┌─────┐
     │ MERN │  │WordPress │  │ PHP │
     │(React)  │(Transient)  │(Session)
     └──────┘  └──────────┘  └─────┘
```

**Caching Strategy:**
- **React**: sessionStorage (30 minutes)
- **WordPress**: Transients (24 hours)
- **PHP**: $_SESSION (duration of visit)

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and configuration
npm run dev
```

The server will start on `http://localhost:5000`

### 2. Admin Dashboard

```bash
cd admin-dashboard
npm install
npm run dev
```

Dashboard runs on `http://localhost:3000`

### 3. Client Integration

Choose one or more:

**React/MERN:**
```bash
cd client-integrations/react
# Copy LicenseProvider.jsx and useLicense.js to your project
```

**WordPress:**
```bash
# Copy wp-licensing-mu.php to /wp-content/mu-plugins/
```

**PHP:**
```bash
# Include license-check.php at top of index.php
```

## 📁 Project Structure

```
project/
├── backend/
│   ├── models/License.js            # Mongoose schema
│   ├── routes/
│   │   ├── verify.js                # Public verification endpoint
│   │   └── admin.js                 # Admin CRUD routes
│   ├── middleware/
│   │   ├── auth.js                  # API key validation
│   │   ├── rateLimiter.js           # Rate limiting
│   │   ├── cors.js                  # CORS configuration
│   │   └── errorHandler.js          # Global error handling
│   ├── jobs/expiryCheck.js          # Cron job for auto-suspension
│   ├── utils/
│   │   ├── logger.js                # Winston logger
│   │   ├── errors.js                # Error handling utilities
│   │   └── crypto.js                # HMAC & cryptography
│   ├── db/connection.js             # MongoDB connection
│   ├── server.js                    # Express app setup
│   ├── package.json
│   └── .env.example
│
├── admin-dashboard/
│   ├── src/
│   │   ├── pages/Dashboard.jsx      # Main dashboard page
│   │   ├── pages/Login.jsx          # Login page
│   │   ├── components/
│   │   │   ├── CreateLicenseForm.jsx
│   │   │   └── LicenseList.jsx
│   │   ├── api/client.js            # Axios API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── client-integrations/
│   ├── react/
│   │   ├── LicenseProvider.jsx      # Context provider
│   │   ├── useLicense.js            # Custom hook
│   │   └── INTEGRATION_EXAMPLE.js   # Usage example
│   ├── wordpress/
│   │   ├── wp-licensing-mu.php      # Must-use plugin
│   │   └── SETUP.md
│   └── php/
│       ├── license-check.php        # Standalone script
│       └── SETUP.md
│
└── docs/
    ├── README.md                    # This file
    ├── API_REFERENCE.md             # Full API documentation
    ├── DEPLOYMENT_HOSTINGER.md      # Hostinger deployment guide
    ├── CLIENT_SETUP_REACT.md
    ├── CLIENT_SETUP_WORDPRESS.md
    └── CLIENT_SETUP_PHP.md
```

## 🌍 Deployment

### Backend (Hostinger)

See [DEPLOYMENT_HOSTINGER.md](docs/DEPLOYMENT_HOSTINGER.md) for detailed instructions.

**Quick Summary:**
1. SSH into Hostinger account
2. Clone repo: `git clone <your-repo>`
3. Install: `npm install`
4. Setup `.env` with MongoDB Atlas URI
5. Configure Node.js app in Hostinger control panel
6. Setup SSL certificate (Let's Encrypt)
7. Start server: `pm2 start server.js`

### MongoDB Atlas

1. Create free tier cluster at mongodb.com/cloud
2. Create database user with minimal permissions
3. Whitelist Hostinger IP: `aaa.bbb.ccc.ddd/32`
4. Generate connection string: `mongodb+srv://user:pass@cluster.mongodb.net/licensing?retryWrites=true&w=majority`

### Admin Dashboard

Deploy to any static host (Vercel, Netlify, GitHub Pages):

```bash
npm run build
# Upload dist/ folder
```

Set `REACT_APP_API_URL` environment variable to your backend URL.

## 🔌 Client Integrations

### React/MERN

Wrap your app with LicenseProvider:

```jsx
import LicenseProvider from './path/to/LicenseProvider';

<LicenseProvider
  domainName="example.com"
  licenseKey="your-license-key"
  apiUrl="http://your-backend.com"
>
  <App />
</LicenseProvider>
```

Full guide: [CLIENT_SETUP_REACT.md](docs/CLIENT_SETUP_REACT.md)

### WordPress

1. Copy `wp-licensing-mu.php` to `/wp-content/mu-plugins/`
2. Go to Settings → Licensing
3. Enter your license key
4. Verify transient caching in wp_options

Full guide: [CLIENT_SETUP_WORDPRESS.md](docs/CLIENT_SETUP_WORDPRESS.md)

### PHP

1. Copy `license-check.php` to your project
2. Add `require_once 'license-check.php'` at top of `index.php`
3. Set environment variables: `LICENSING_KEY`, `LICENSING_DOMAIN`, `LICENSING_API_URL`
4. Test: visit your site

Full guide: [CLIENT_SETUP_PHP.md](docs/CLIENT_SETUP_PHP.md)

## 📡 API Documentation

### Public Endpoint

#### POST /api/v1/verify

Verify a license (no authentication required)

**Request:**
```json
{
  "domainName": "example.com",
  "licenseKey": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

**Response:**
```json
{
  "status": "active",
  "message": "License is active and valid"
}
```

or

```json
{
  "status": "suspended",
  "message": "License is suspended"
}
```

### Admin Endpoints

All admin endpoints require `x-api-key` header with your `ADMIN_API_KEY`.

**Full API Reference:** [API_REFERENCE.md](docs/API_REFERENCE.md)

Examples:
- `GET /api/v1/admin/licenses` - List all licenses
- `POST /api/v1/admin/licenses` - Create license
- `PATCH /api/v1/admin/licenses/:id/suspend` - Suspend license
- `PATCH /api/v1/admin/licenses/:id/resume` - Resume license
- `PATCH /api/v1/admin/licenses/:id/extend` - Extend license
- `GET /api/v1/admin/stats` - Dashboard statistics

## 📊 Admin Dashboard

### Features

- 📈 Dashboard with statistics (total, active, suspended, expiring soon)
- ✏️ Create, edit, delete licenses
- 🔒 Suspend/resume licenses with custom reasons
- ⏱️ Extend license expiry dates
- 🔍 Filter licenses by status, platform, invoice status
- 📋 Paginated license list
- 🔑 API key authentication

### Login

Default credentials:
- API Key: Same as `ADMIN_API_KEY` from backend `.env`

### Usage

1. Start dashboard: `npm run dev` (runs on port 3000)
2. Enter your admin API key
3. Manage licenses from the dashboard

## ⚙️ Environment Variables

### Backend (.env)

```bash
# MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/licensing

# Server
API_PORT=5000
NODE_ENV=production

# Admin Auth
ADMIN_API_KEY=your-secure-api-key-here
JWT_SECRET=your-jwt-secret
HMAC_SECRET=your-hmac-secret

# Logging
LOG_LEVEL=info

# CORS
CORS_ORIGIN=*

# Rate Limiting
RATE_LIMIT_POINTS=100
RATE_LIMIT_DURATION=900

# Cron Job
EXPIRY_CHECK_SCHEDULE=0 2 * * *
```

### React (.env.local)

```bash
REACT_APP_DOMAIN=example.com
REACT_APP_LICENSE_KEY=your-license-key
REACT_APP_API_URL=http://localhost:5000
```

### WordPress (wp-config.php)

```php
define('LICENSING_API_URL', 'http://your-backend.com');
define('LICENSING_DOMAIN', 'yourdomain.com');
```

Set license key via WordPress admin panel.

### PHP (.env or server config)

```bash
LICENSING_API_URL=http://your-backend.com
LICENSING_DOMAIN=yourdomain.com
LICENSING_KEY=your-license-key
```

## 🔐 Security Considerations

1. **API Key**: Store securely in environment variables, not in code
2. **HTTPS**: Always use HTTPS in production
3. **Whitelist IPs**: On Hostinger, restrict admin endpoints to your IP
4. **Rate Limiting**: Enabled by default (100 req/15min for verify, 50/15min for admin)
5. **HMAC Signing**: Optional layer for request validation
6. **CORS**: Strict for admin endpoints, permissive for verify endpoint

## 📝 License Key Format

License keys are generated as UUIDs:
```
xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
e.g., 550e8400-e29b-41d4-a716-446655440000
```

## 🆘 Troubleshooting

### License verification fails on client

- Verify domainName and licenseKey are correct
- Check API is running and accessible from client IP
- Review server logs: `tail -f backend/logs/combined.log`
- Test manually: `curl -X POST http://localhost:5000/api/v1/verify -d '...'`

### WordPress transient not caching

- Ensure transients are enabled: `define('WP_CACHE', true);`
- Check `/wp-content/` folder is writable
- Verify license key is set in WordPress settings
- Manual cache clear: Go to Settings → Licensing, click "Clear Cache"

### PHP script triggers maintenance on every request

- Verify $_SESSION is enabled on server
- Check cURL is installed: `php -m | grep curl`
- Verify API URL is accessible from server
- Test cURL manually: `curl -X POST http://api-url/api/v1/verify`

### Hostinger deployment issues

See [DEPLOYMENT_HOSTINGER.md](docs/DEPLOYMENT_HOSTINGER.md#troubleshooting)

## 📞 Support

For issues or questions:
1. Check the relevant setup guide
2. Review API_REFERENCE.md for endpoint details
3. Check server logs for errors
4. Verify environment variables are set correctly

## 📄 License

MIT License - See LICENSE file

## 🎓 Next Steps

1. ✅ Set up backend server
2. ✅ Configure MongoDB Atlas
3. ✅ Deploy to Hostinger
4. ✅ Setup admin dashboard
5. ✅ Integrate with client applications
6. ✅ Test license verification
7. ✅ Monitor with logging and alerts

---

**Version**: 1.0.0  
**Last Updated**: May 2026  
**Production Ready**: ✅ Yes
