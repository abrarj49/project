# Deployment Guide: Hostinger

Complete step-by-step guide to deploy the Centralized Licensing System backend on Hostinger.

## Prerequisites

- Hostinger shared hosting account with Node.js support (Business plan or higher)
- MongoDB Atlas account (free tier OK for starting)
- SSH access to Hostinger
- Git installed on Hostinger (usually pre-installed)

## Step 1: Prepare MongoDB Atlas

### 1.1 Create MongoDB Cluster

1. Go to [mongodb.com/cloud](https://mongodb.com/cloud) and log in
2. Click "Create" → Select "Free" tier (M0 cluster)
3. Choose region closest to your server location
4. Name your cluster (e.g., "licensing-prod")
5. Click "Create"

### 1.2 Create Database User

1. Go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `licensing_user`
5. Password: Generate secure password (save it!)
6. Database User Privileges: "Read and write to any database"
7. Click "Create Database User"

### 1.3 Whitelist Hostinger IP

1. Go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (or add specific Hostinger IP)
   - For production: Add only Hostinger's IP
   - Get IP from your Hostinger control panel
4. Description: "Hostinger Server"
5. Confirm

### 1.4 Get Connection String

1. Go to "Databases" and click "Connect"
2. Choose "Drivers" option
3. Select "Node.js" driver
4. Copy connection string: `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`
5. Replace `<username>` and `<password>` with your credentials
6. Replace `database` with `licensing`

---

## Step 2: Prepare Your Repository

### 2.1 Initialize Git Repository

```bash
cd project
git init
git add .
git commit -m "Initial commit: Licensing system"
```

### 2.2 Push to GitHub/GitLab

```bash
git remote add origin https://github.com/yourusername/licensing-system.git
git push -u origin main
```

---

## Step 3: SSH into Hostinger

```bash
ssh username@your-hostinger-server.com
```

If prompted for password, enter your Hostinger account password.

---

## Step 4: Clone Repository

```bash
cd ~
git clone https://github.com/yourusername/licensing-system.git licensing
cd licensing/backend
```

---

## Step 5: Install Dependencies

```bash
npm install
```

This installs all packages from `package.json`.

---

## Step 6: Create Environment File

```bash
cp .env.example .env
nano .env
```

Edit `.env` with your configuration:

```bash
# MongoDB Connection (from step 1.4)
MONGODB_URI=mongodb+srv://licensing_user:your_secure_password@cluster0.xxxxx.mongodb.net/licensing?retryWrites=true&w=majority

# Server Configuration
API_PORT=5000
NODE_ENV=production

# Admin Authentication - CHANGE THIS!
ADMIN_API_KEY=your-super-secure-api-key-here-minimum-32-characters

# Other configuration
JWT_SECRET=another-secure-secret-for-jwt
HMAC_SECRET=yet-another-secure-secret

LOG_LEVEL=info
CORS_ORIGIN=*
RATE_LIMIT_POINTS=100
RATE_LIMIT_DURATION=900
EXPIRY_CHECK_SCHEDULE=0 2 * * *
```

**Security Tips:**
- Use strong, random API_KEY (32+ characters)
- Don't use the same secrets for different variables
- You can generate secrets with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

To save and exit nano: Press `Ctrl+X`, then `Y`, then `Enter`.

---

## Step 7: Test Locally on Hostinger

```bash
npm run dev
```

If it works, you should see:
```
✓ MongoDB connected successfully
✓ Server running on http://localhost:5000
✓ License verification endpoint: POST http://localhost:5000/api/v1/verify
```

Press `Ctrl+C` to stop.

---

## Step 8: Install Process Manager (PM2)

```bash
npm install -g pm2
```

This keeps your app running even if the terminal closes.

---

## Step 9: Start App with PM2

```bash
pm2 start server.js --name "licensing"
pm2 save
pm2 startup
```

The last command outputs shell commands to run - copy and paste them.

---

## Step 10: Configure Hostinger Proxy

In Hostinger control panel:

1. Go to "Node.js" or "App Management"
2. Click "Create Application"
3. Select your domain or subdomain (e.g., `licensing-api.yourdomain.com`)
4. Choose "Node.js"
5. Set port to `5000` (matches `API_PORT` in .env)
6. Set startup file to `server.js`
7. Node.js version: 16 or higher
8. Click "Create Application"

Hostinger automatically sets up SSL certificate and proxies requests to your Node.js app.

---

## Step 11: Setup SSL Certificate

Most Hostinger plans include free SSL with AutoSSL. 

1. In control panel, go to "SSL/TLS"
2. If AutoSSL is enabled, your certificate should auto-renew
3. Test: Visit `https://licensing-api.yourdomain.com/health`

You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "data": {
    "status": "ok",
    "timestamp": "2024-05-10T..."
  }
}
```

---

## Step 12: Test API Endpoints

### Health Check (no auth needed)

```bash
curl https://licensing-api.yourdomain.com/health
```

### Create License (requires API key)

```bash
curl -X POST https://licensing-api.yourdomain.com/api/v1/admin/licenses \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-admin-api-key" \
  -d '{
    "clientName": "Test Client",
    "domainName": "test.com",
    "platform": "MERN"
  }'
```

### Verify License

```bash
curl -X POST https://licensing-api.yourdomain.com/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{
    "domainName": "test.com",
    "licenseKey": "license-key-from-response-above"
  }'
```

---

## Step 13: View Logs

```bash
# Real-time logs
pm2 logs licensing

# Last 100 lines
pm2 logs licensing --lines 100

# View error log
tail -f ~/licensing/backend/logs/error.log
```

---

## Step 14: Setup Admin Dashboard

### Option A: Deploy to Vercel (Recommended)

```bash
cd ~/licensing/admin-dashboard
npm run build
```

1. Create account on [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your Git repository
4. In Environment Variables, add:
   ```
   REACT_APP_API_URL=https://licensing-api.yourdomain.com
   ```
5. Deploy!

### Option B: Deploy to Hostinger

```bash
cd ~/licensing/admin-dashboard
npm run build
```

1. Upload `dist/` folder to public_html via FTP
2. Create `.htaccess` for SPA routing:
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

---

## Step 15: Monitor and Maintain

### Check Server Status

```bash
pm2 status
pm2 monit
```

### Restart App

```bash
pm2 restart licensing
```

### Stop App

```bash
pm2 stop licensing
```

### Start App

```bash
pm2 start licensing
```

### Update Code

```bash
cd ~/licensing/backend
git pull origin main
npm install
pm2 restart licensing
```

---

## Step 16: Setup Auto-Renewal

Ensure your licensing system is always up:

### Create Update Script

```bash
nano ~/update-licensing.sh
```

Add:
```bash
#!/bin/bash
cd ~/licensing/backend
git pull origin main
npm install
pm2 restart licensing
pm2 save
```

Save and make executable:
```bash
chmod +x ~/update-licensing.sh
```

### Add to Crontab

```bash
crontab -e
```

Add line:
```
0 3 * * * ~/update-licensing.sh >> ~/update-licensing.log 2>&1
```

This runs update every day at 3 AM.

---

## Troubleshooting

### Issue: "Cannot find module 'express'"

**Solution:**
```bash
cd ~/licensing/backend
npm install
pm2 restart licensing
```

### Issue: "MongoDB connection failed"

**Solutions:**
1. Verify connection string in `.env`
2. Check IP is whitelisted in MongoDB Atlas
3. Verify credentials are correct
4. Test connection: `mongo "mongodb+srv://user:pass@cluster.mongodb.net"`

### Issue: "Port 5000 already in use"

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill it
kill -9 <PID>

# Restart PM2
pm2 restart licensing
```

### Issue: "Cannot GET /api/v1/verify"

**Solutions:**
1. Check server is running: `pm2 status`
2. Check logs: `pm2 logs licensing`
3. Verify SSL is working: `curl https://licensing-api.yourdomain.com/health`
4. Check CORS is enabled

### Issue: Rate limit returning 429 Too Many Requests

**Solution:**
- Wait for retry time indicated in headers
- Or increase `RATE_LIMIT_POINTS` in `.env`
- Or modify rate limiter in `middleware/rateLimiter.js`

### Issue: "Cannot connect from client app"

**Solutions:**
1. Verify backend URL is correct and reachable
2. Check CORS origin is whitelisted
3. Verify API key is correct (for admin endpoints)
4. Test with curl first: 
   ```bash
   curl -X POST https://your-api-url/api/v1/verify -d '...'
   ```

### Issue: Hostinger "502 Bad Gateway"

**Solutions:**
1. Check PM2 is running: `pm2 status`
2. View Node.js app logs in Hostinger control panel
3. Restart PM2: `pm2 restart all`
4. Check error log: `tail -f backend/logs/error.log`

---

## Performance Optimization

### Enable Compression

Add to `server.js`:
```javascript
import compression from 'compression';
app.use(compression());
```

Install: `npm install compression`

### Optimize MongoDB

- Add indexes (already done in model)
- Use pagination for large result sets
- Enable query profiling for slow queries

### Monitor Performance

```bash
pm2 monit
```

Watch CPU and memory usage.

---

## Security Checklist

- ✅ Change `ADMIN_API_KEY` to strong random value
- ✅ Enable HTTPS (SSL certificate configured)
- ✅ Whitelist only Hostinger IP in MongoDB
- ✅ Keep Node.js updated
- ✅ Setup firewall rules if available
- ✅ Regular backups of MongoDB
- ✅ Monitor logs for suspicious activity
- ✅ Use environment variables for secrets
- ✅ Keep dependencies updated: `npm audit fix`

---

## Backup and Recovery

### Backup MongoDB

In MongoDB Atlas:
1. Go to "Backup" section
2. Click "Take Snapshot Now" (free tier)
3. Download snapshots regularly

### Backup Code

GitHub automatically backups your repo.

---

## Next Steps

1. ✅ Deploy backend to Hostinger
2. ✅ Deploy admin dashboard to Vercel/Hostinger
3. ✅ Test all API endpoints
4. ✅ Integrate with client applications (React, WordPress, PHP)
5. ✅ Monitor logs and setup alerts
6. ✅ Create license for first client
7. ✅ Test license verification from client app

---

## Support

- **Hostinger Support**: [support.hostinger.com](https://support.hostinger.com)
- **MongoDB Docs**: [docs.mongodb.com](https://docs.mongodb.com)
- **PM2 Docs**: [pm2.io](https://pm2.io)
- **Node.js Docs**: [nodejs.org](https://nodejs.org)

---

**Last Updated**: May 2026  
**Hostinger Plan**: Business or higher (Node.js required)
