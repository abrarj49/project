# QUICK START GUIDE

## 🚀 Get Started in 5 Minutes

### 1. Backend Setup (Terminal 1)

```bash
cd backend
npm install
cp .env.example .env

# Edit .env with your MongoDB connection:
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/licensing
nano .env

npm run dev
```

✅ Server should run on http://localhost:5000

### 2. Test Backend (Terminal 2)

```bash
# Create a test license
curl -X POST http://localhost:5000/api/v1/admin/licenses \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-admin-api-key" \
  -d '{
    "clientName": "Test Client",
    "domainName": "test.local",
    "platform": "MERN"
  }'

# Copy the licenseKey from response, then verify it:
curl -X POST http://localhost:5000/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{
    "domainName": "test.local",
    "licenseKey": "paste-key-here"
  }'

# Should return: { "status": "active", ... }
```

### 3. Admin Dashboard (Terminal 3)

```bash
cd admin-dashboard
npm install
npm run dev
```

✅ Dashboard should open at http://localhost:3000

**Login**: Use `ADMIN_API_KEY` from backend `.env` file

### 4. Test React Integration

```bash
# In your React app
npm install

# Add to your main.jsx:
import LicenseProvider from './path/to/LicenseProvider.jsx';

<LicenseProvider
  domainName="test.local"
  licenseKey="your-license-key-here"
  apiUrl="http://localhost:5000"
>
  <App />
</LicenseProvider>
```

### 5. Test Suspension

1. Go to admin dashboard (http://localhost:3000)
2. Click "Suspend" on your test license
3. Refresh React app → should show maintenance page ✅

## 📁 File Structure Reference

```
project/
├── backend/              # Node.js server (start here)
│   ├── server.js        # Main entry point
│   └── .env             # Configure this
├── admin-dashboard/     # React UI (second)
├── client-integrations/ # Copy to your apps
│   ├── react/
│   ├── wordpress/
│   └── php/
└── docs/               # Full guides
```

## 🔐 Important Setup Steps

1. **Change ADMIN_API_KEY** in `backend/.env`:
   ```bash
   ADMIN_API_KEY=your-super-secure-key-minimum-32-characters
   ```

2. **Get MongoDB Connection** from [mongodb.com/cloud](https://mongodb.com/cloud):
   - Create free cluster
   - Copy connection string
   - Update `MONGODB_URI` in `.env`

3. **Test API**:
   ```bash
   curl http://localhost:5000/health
   # Should return: {"success": true, ...}
   ```

## 📊 Database Setup

```bash
# MongoDB Atlas (Free)
1. Go to mongodb.com/cloud
2. Create cluster (M0 free tier)
3. Create user: licensing_user / secure_password
4. Whitelist IP: Allow all or specific IP
5. Get connection string
6. Add to backend/.env as MONGODB_URI
```

## 🧪 Full Integration Test

```bash
# 1. Create license via API
LICENSE_KEY=$(curl -s -X POST http://localhost:5000/api/v1/admin/licenses \
  -H "Content-Type: application/json" \
  -H "x-api-key: test-key" \
  -d '{"clientName":"Test","domainName":"example.com","platform":"MERN"}' \
  | grep -o '"licenseKey":"[^"]*' | cut -d'"' -f4)

echo "License Key: $LICENSE_KEY"

# 2. Verify it's active
curl -X POST http://localhost:5000/api/v1/verify \
  -H "Content-Type: application/json" \
  -d "{\"domainName\":\"example.com\",\"licenseKey\":\"$LICENSE_KEY\"}"

# Should show: "status": "active"
```

## 🚨 Common Issues

| Issue | Solution |
|-------|----------|
| MongoDB connection fails | Check connection string in `.env` and IP whitelist |
| CORS error | Backend is running on localhost:5000, frontend tries external |
| Dashboard won't login | Verify `ADMIN_API_KEY` is set in backend `.env` |
| Verification always fails | Ensure `domainName` matches exactly (case-insensitive) |
| 404 on /api/v1/verify | Backend not running or CORS issue |

## 📚 Next: Full Documentation

- **API Reference**: See [docs/API_REFERENCE.md](docs/API_REFERENCE.md)
- **React Integration**: See [docs/CLIENT_SETUP_REACT.md](docs/CLIENT_SETUP_REACT.md)
- **WordPress**: See [docs/CLIENT_SETUP_WORDPRESS.md](docs/CLIENT_SETUP_WORDPRESS.md)
- **PHP**: See [docs/CLIENT_SETUP_PHP.md](docs/CLIENT_SETUP_PHP.md)
- **Production Deployment**: See [docs/DEPLOYMENT_HOSTINGER.md](docs/DEPLOYMENT_HOSTINGER.md)

## 🎯 Production Checklist

Before going live:

- [ ] Change `ADMIN_API_KEY` to secure random value
- [ ] Use HTTPS for all endpoints
- [ ] Setup SSL certificate
- [ ] Whitelist only necessary IPs in MongoDB
- [ ] Enable logging and monitoring
- [ ] Test suspension/resumption flow
- [ ] Test automatic expiry with cron job
- [ ] Setup backups for MongoDB
- [ ] Deploy admin dashboard to secure location
- [ ] Document for your team

## 💡 Pro Tips

1. **Cache Optimization**:
   - React: 30 min cache = fewer API calls, fresh every 30 min
   - WordPress: 24 hr cache = very fast, manual refresh available
   - PHP: Session cache = instant, per-user session

2. **Testing Suspension**:
   - Create license → Suspend → Refresh client → See maintenance page
   - Resume → License becomes active again

3. **Monitor**:
   - `pm2 logs licensing` to watch real-time logs
   - Check database size in MongoDB Atlas
   - Monitor API response times

4. **Scaling**:
   - Rate limits prevent abuse (100 req/15min for verify)
   - Caching reduces database load
   - Cron jobs run automatically at scheduled time

## 🆘 Need Help?

1. Check **docs/** folder for detailed guides
2. Review **API_REFERENCE.md** for endpoint details
3. Check server logs: `npm run dev` shows errors
4. Test with curl before debugging client

---

**Ready to deploy?** See [DEPLOYMENT_HOSTINGER.md](docs/DEPLOYMENT_HOSTINGER.md)

**Version**: 1.0.0 | **Status**: Production Ready ✅
