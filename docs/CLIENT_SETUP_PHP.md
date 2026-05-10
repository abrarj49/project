# PHP Client Integration

Complete guide to integrate license verification in PHP applications.

## Installation

### Step 1: Copy Script

1. Download `license-check.php` from `client-integrations/php/`
2. Place it in your project root or `includes/` folder
3. Example location: `/app/includes/license-check.php`

### Step 2: Include in index.php

Open your main `index.php` (or entry point) and add at the VERY TOP, before any output:

```php
<?php
// license-check.php MUST be first line before any output
require_once __DIR__ . '/includes/license-check.php';

// Rest of your application code...
?>
```

**IMPORTANT**: This must be the first line. No HTML, whitespace, or echo statements before it.

### Step 3: Configure Environment

Set environment variables for your server:

```bash
export LICENSING_API_URL="https://your-licensing-server.com"
export LICENSING_DOMAIN="yourdomain.com"
export LICENSING_KEY="your-license-key-here"
```

Or in `.env` file (if using PHP dotenv):

```
LICENSING_API_URL=https://your-licensing-server.com
LICENSING_DOMAIN=yourdomain.com
LICENSING_KEY=your-license-key-here
```

Or directly in PHP (before include):

```php
<?php
define('LICENSING_API_URL', 'https://your-licensing-server.com');
define('LICENSING_DOMAIN', 'yourdomain.com');
define('LICENSING_KEY', 'your-license-key-here');

require_once 'license-check.php';
?>
```

## How It Works

1. **First Request**: Calls licensing API, caches in $_SESSION
2. **Subsequent Requests**: Uses session cache (no API call)
3. **Session Duration**: Cache lasts for user's entire session
4. **Suspended**: Sends HTTP 503 + maintenance page, stops all execution

## Configuration

### Minimal Setup

```php
// At top of index.php
require_once __DIR__ . '/license-check.php';
```

Uses environment variables for config.

### Advanced Setup

```php
// Define constants before require
define('LICENSING_API_URL', 'https://api.company.com');
define('LICENSING_DOMAIN', 'yourdomain.com');
define('LICENSING_KEY', getenv('LICENSE_KEY')); // From env or secure config

require_once __DIR__ . '/license-check.php';

// Now your app code
echo "App is running...";
```

### Without License Key

If no `LICENSING_KEY` is set, the script is skipped:

```php
// license-check.php detects if LICENSING_KEY is empty and returns early
// This allows development without licensing configured
```

## Testing

### Test Active License

1. Set environment variables with valid license
2. Visit your site
3. Should load normally

### Verify Cache

```php
// After requiring license-check.php, check session:
session_start();
var_dump($_SESSION['licensing_status']);
// Output: string 'active'
```

### Test Suspended License

1. Suspend license in admin dashboard
2. Clear your browser session (new session):
   - Open in private/incognito window, or
   - Delete cookies
3. Visit site
4. Should see maintenance page

### Manual Testing

Test the script directly:

```bash
# Start session in CLI
php -r "
session_start();
define('LICENSING_API_URL', 'http://localhost:5000');
define('LICENSING_DOMAIN', 'example.com');
define('LICENSING_KEY', 'your-key');
require_once 'license-check.php';
echo 'License: ' . (\$_SESSION['licensing_status'] ?? 'not set');
"
```

## Environment Variables

### Via System

```bash
# Linux/Mac
export LICENSING_API_URL="https://api.licensing.com"
export LICENSING_DOMAIN="yourdomain.com"
export LICENSING_KEY="key-here"

# Windows (PowerShell)
$env:LICENSING_API_URL="https://api.licensing.com"
$env:LICENSING_DOMAIN="yourdomain.com"
$env:LICENSING_KEY="key-here"
```

### Via .htaccess

```apache
SetEnv LICENSING_API_URL https://api.licensing.com
SetEnv LICENSING_DOMAIN yourdomain.com
SetEnv LICENSING_KEY your-key-here
```

### Via php.ini

```ini
auto_prepend_file = /path/to/license-check.php
```

Also set in php.ini:
```ini
[LICENSING]
api_url = https://api.licensing.com
domain = yourdomain.com
key = your-key
```

### Via Docker

```dockerfile
ENV LICENSING_API_URL=https://api.licensing.com
ENV LICENSING_DOMAIN=yourdomain.com
ENV LICENSING_KEY=your-key
```

## Session Configuration

The script uses `$_SESSION` for caching (duration of user's visit).

### Enable Sessions

```php
// Add to index.php or config:
session_start(); // Call BEFORE license-check.php

require_once 'license-check.php';
```

### Session Settings

Default cache duration is entire session. To change:

Edit `license-check.php`:

```php
define('LICENSING_CACHE_TIME', 3600); // 1 hour cache instead of full session
```

### Session Storage

For better performance, use Redis or Memcached:

```php
// php.ini configuration
session.save_handler = redis
session.save_path = "tcp://127.0.0.1:6379"
```

## Troubleshooting

### Maintenance page shows on first load but not refreshes

**Expected behavior** - Cache lasts entire session.

**To force refresh**:
```php
// Clear session cache manually
unset($_SESSION['licensing_status']);
unset($_SESSION['licensing_timestamp']);
```

### "Cannot find module" or 503 error

**Issue**: cURL not installed or API unreachable

**Check**:
```bash
php -m | grep curl
curl -X POST https://your-api-url/api/v1/verify
```

**Fix**:
- Install PHP cURL: `apt-get install php-curl`
- Or modify script to use file_get_contents + stream context

### Header already sent error

**Issue**: `license-check.php` is not the first line in index.php

**Fix**: Move require to absolute first line:

```php
<?php
// MUST be line 1
require_once 'license-check.php';

// Everything else after
?>
```

### License verification always fails

1. **Verify domain**: `echo $_SERVER['HTTP_HOST'];`
2. **Check license key**: Compare with admin dashboard
3. **Test API**: `curl -X POST https://api-url/api/v1/verify -d '{...}'`
4. **Check logs**: `tail -f /var/log/php-errors.log`

### Cache not working

**Issue**: `$_SESSION` not initialized

**Solution**:
```php
// At top of index.php, BEFORE require
session_start();
require_once 'license-check.php';
```

### Slow site after integration

**Issue**: API calls are slow or timing out

**Solutions**:
1. Increase timeout in script (5 seconds default):
   ```php
   curl_setopt($curl, CURLOPT_TIMEOUT, 10); // 10 seconds
   ```

2. Verify API server is responsive:
   ```bash
   curl -w "@-" -o /dev/null -s "https://your-api/health" 
   ```

3. Check network latency to API

4. Reduce API calls by increasing cache duration

### 503 status code but not suspended

**Check**:
1. Is license actually suspended in admin dashboard?
2. Session still valid? (close and reopen browser)
3. Cache expired? Clear session manually

## Customization

### Custom Maintenance HTML

Edit `licensing_get_html()` function in script:

```php
function licensing_get_html() {
  return <<<'HTML'
    <!DOCTYPE html>
    <html>
    <body>
      <h1>Custom Maintenance Message</h1>
      <p>Contact: support@company.com</p>
    </body>
    </html>
  HTML;
}
```

### Allow Specific URLs During Maintenance

Modify script before die():

```php
$excluded_paths = ['/api/', '/health', '/status'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

foreach ($excluded_paths as $excluded) {
  if (strpos($path, $excluded) === 0) {
    return; // Skip license check for this path
  }
}

licensing_die();
```

### Log License Checks

Add logging to script:

```php
file_put_contents(
  '/var/log/licensing.log',
  date('Y-m-d H:i:s') . " - Domain: {$_SERVER['HTTP_HOST']}, Status: {$status}\n",
  FILE_APPEND
);
```

## Performance Optimization

### Reduce API Calls

Extend cache duration:

```php
define('LICENSING_CACHE_TIME', 86400); // 24 hours instead of session
```

### Use Async Verification (Advanced)

Use cURL's background mode or Job Queue:

```php
// Call API in background, don't wait for response
exec("php verify-license.php {$_SERVER['HTTP_HOST']} &> /dev/null &");
```

### Failover Strategy

Modify to allow access if API is down:

```php
$status = licensing_call_api();

if (!$status) {
  // API failed, allow access (graceful degradation)
  // Or set to suspended (fail-secure)
  $status = 'active';
}
```

## Production Checklist

- ✅ license-check.php is first line in index.php
- ✅ Environment variables are set
- ✅ cURL is installed and working
- ✅ Sessions are enabled
- ✅ HTTPS used for API URL
- ✅ License key is stored securely (environment var, not hardcoded)
- ✅ Tested with active license (loads normally)
- ✅ Tested with suspended license (maintenance page shows)
- ✅ Logs are being written
- ✅ Error handling in place

## Example Implementations

### Simple PHP App

```php
<?php
// index.php
require_once 'license-check.php';

echo "My Website";
?>
```

### With Config File

```php
<?php
// index.php
require_once 'config/licensing.php';
require_once 'license-check.php';

include 'pages/home.php';
?>
```

```php
<?php
// config/licensing.php
define('LICENSING_API_URL', $_ENV['LICENSING_API_URL'] ?? 'http://localhost:5000');
define('LICENSING_DOMAIN', $_ENV['LICENSING_DOMAIN'] ?? $_SERVER['HTTP_HOST']);
define('LICENSING_KEY', $_ENV['LICENSING_KEY'] ?? '');
?>
```

### Laravel Integration

```php
<?php
// bootstrap/app.php - at very top
require_once __DIR__ . '/license-check.php';

// Rest of Laravel bootstrap...
?>
```

### Symfony Integration

```yaml
# config/services.yaml
parameters:
  licensing_api_url: '%env(LICENSING_API_URL)%'
  licensing_domain: '%env(LICENSING_DOMAIN)%'
  licensing_key: '%env(LICENSING_KEY)%'
```

```php
<?php
// public/index.php
require_once __DIR__ . '/../vendor/autoload.php';
require_once __DIR__ . '/../licensing-check.php';

// Create kernel...
?>
```

## Support

- Check PHP error log for debugging
- Verify environment variables: `phpinfo()`
- Test cURL: `php -m | grep curl`
- Verify API: `curl https://your-api/health`

---

**Last Updated**: May 2026  
**PHP Version**: 7.0+
