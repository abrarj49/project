# Simple HTML/CSS/JavaScript License Verification

A lightweight, vanilla JavaScript frontend for verifying software licenses without any build tools or frameworks.

## Features

✅ **No Dependencies** - Pure HTML, CSS, and JavaScript  
✅ **Responsive Design** - Works on desktop, tablet, and mobile  
✅ **Client-Side Caching** - 30-minute cache using localStorage  
✅ **Beautiful UI** - Modern gradient design with smooth animations  
✅ **API Integration** - Connects to your licensing server  
✅ **Real-time Stats** - Shows cached licenses and storage size  

## Quick Start

### Option 1: Local File (No Server Required)

```bash
# Simply open the file in a browser
file:///path/to/simple-html/index.html
```

### Option 2: With HTTP Server

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using PHP
php -S localhost:8000

# Then visit: http://localhost:8000/simple-html/
```

### Option 3: Copy to Your Website

1. Copy all three files to your web directory:
   - `index.html`
   - `styles.css`
   - `script.js`

2. Access via your website URL

## Files

| File | Purpose |
|------|---------|
| `index.html` | Main HTML structure with form and results |
| `styles.css` | Responsive styling with animations |
| `script.js` | Verification logic and cache management |

## Configuration

### Change API Server URL

1. **In Browser**: Click "Settings" link in footer
2. **Default**: `http://localhost:5000`
3. **Auto-saved**: Your preference is stored in localStorage

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Clear cache |
| `Ctrl+R` | Reset form |

## How It Works

### Verification Flow

```
User Input
    ↓
Check Local Cache (30 min)
    ↓
If Cached → Display Cached Result
If Not → Send API Request
    ↓
API Response
    ↓
Cache Result + Display
    ↓
Update Stats
```

### API Endpoint

```bash
POST /api/v1/verify
Content-Type: application/json

{
  "domainName": "example.com",
  "licenseKey": "956463bd-8f92-4acb-a299-4f759a3c3f77"
}

# Success Response
{
  "status": "active",
  "message": "License is active and valid"
}

# Error Response
{
  "statusCode": 400,
  "message": "License not found or invalid"
}
```

## Usage Examples

### Verify a License

1. Enter domain: `example.com`
2. Enter license key: `956463bd-8f92-4acb-a299-4f759a3c3f77`
3. Click "Verify License"
4. Result displays instantly (cached or from API)

### Clear Cache

Option A: Click "Clear Cache" button in the info section  
Option B: Press `Ctrl+K`  
Option C: Clear browser localStorage manually

### Change API Server

1. Click "Settings" in footer
2. Enter new URL (e.g., `https://api.yourdomain.com`)
3. Your choice is remembered

## Cache Management

### Storage

- **Location**: Browser localStorage
- **Key**: `licenseVerificationCache`
- **Size**: Typically < 1KB per license
- **Expiry**: 30 minutes

### View Cache Stats

Cache statistics display in the "Cache Information" box:
- **Cached Licenses**: Number of licenses in cache
- **Cache Size**: Total bytes used

### Clear Options

```javascript
// Via UI: Click "Clear Cache" button
// Via Console: 
localStorage.removeItem('licenseVerificationCache');

// Complete browser storage clear:
localStorage.clear();
```

## Browser Compatibility

| Browser | Support |
|---------|---------|
| Chrome 90+ | ✅ Full |
| Firefox 88+ | ✅ Full |
| Safari 14+ | ✅ Full |
| Edge 90+ | ✅ Full |
| IE 11 | ❌ Not supported |

## Customization

### Change Colors

Edit `styles.css` CSS variables:

```css
:root {
    --primary-color: #2563eb;      /* Main blue */
    --success-color: #10b981;      /* Green */
    --error-color: #ef4444;        /* Red */
    --bg-color: #f3f4f6;           /* Light gray */
    /* ... more variables ... */
}
```

### Change Cache Duration

Edit `script.js` configuration:

```javascript
const CONFIG = {
    CACHE_KEY: 'licenseVerificationCache',
    CACHE_EXPIRY: 30 * 60 * 1000, // Change this value (milliseconds)
    API_TIMEOUT: 10000,
};
```

### Modify Form Fields

Edit `index.html` to add/remove fields, then update `script.js` to handle them.

## Troubleshooting

### "API server is unreachable"

- ✓ Verify API server is running
- ✓ Check if correct URL is set in settings
- ✓ Check browser console for CORS errors
- ✓ Verify firewall allows requests

### "License not found"

- ✓ Double-check domain spelling (case-insensitive)
- ✓ Verify license key is correct (UUID format)
- ✓ Ensure license exists in admin dashboard

### "Cache not clearing"

```javascript
// Manual cache clear via console
cache.clear();
```

### Results not loading

- ✓ Check browser console (F12) for errors
- ✓ Verify API response is valid JSON
- ✓ Check network tab to see request/response

## Security Notes

⚠️ **Frontend Application** - This is a client-side verification tool  
⚠️ **Not for Authentication** - Don't use for security-critical operations  
⚠️ **API Key Exposure** - Currently sends requests without API key (public endpoint)  

For production:
- Use HTTPS only
- Implement server-side verification
- Add rate limiting
- Consider API key authentication

## Development

### Project Structure

```
simple-html/
├── index.html      # HTML structure
├── styles.css      # Styling
├── script.js       # JavaScript logic
└── README.md       # This file
```

### Key Functions

- `verifyLicenseAPI()` - Makes API request
- `LicenseCache` - Manages localStorage cache
- `displayResult()` - Shows verification results
- `updateCacheStats()` - Updates displayed statistics

### Extending Features

Add new fields to form:
1. Add HTML input in `index.html`
2. Get value in `handleVerification()`
3. Send with API request

## Support

For issues or questions:

1. Check browser console for error messages
2. Review network tab for API responses
3. Verify API server is running and accessible
4. Clear cache and try again

## License

Part of the Centralized Software Licensing System  
© 2026 All rights reserved.

## Files Reference

- [index.html](./index.html) - HTML markup
- [styles.css](./styles.css) - CSS styling  
- [script.js](./script.js) - JavaScript functionality
