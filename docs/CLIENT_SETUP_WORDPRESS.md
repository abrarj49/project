# WordPress Client Integration

Complete guide to integrate license verification in WordPress sites.

## Installation

### Step 1: Upload mu-plugin

1. Connect to your server via SFTP or File Manager
2. Navigate to `/wp-content/`
3. If `mu-plugins` folder doesn't exist, create it
4. Upload `wp-licensing-mu.php` to `/wp-content/mu-plugins/`

The file will be automatically activated when placed in this folder.

### Step 2: Verify Installation

1. Log in to WordPress admin
2. Go to **Settings → Licensing**
3. You should see the licensing settings page

## Configuration

### Method 1: WordPress Admin Panel (Easiest)

1. Go to **Settings → Licensing**
2. Enter your license key in the "License Key" field
3. Click "Save Changes"
4. The key is stored in the database (wp_options table)

### Method 2: wp-config.php (More Secure)

Edit `/wp-config.php` and add before "That's all, stop editing!":

```php
define('LICENSING_API_KEY', 'your-license-key-here');
```

### Method 3: Environment Variables

If your server supports .env files:

```
LICENSING_KEY=your-license-key-here
LICENSING_API_URL=https://your-licensing-server.com
LICENSING_DOMAIN=yourdomain.com
```

## How It Works

1. **First Visit**: Plugin calls licensing API, caches result for 24 hours
2. **Subsequent Visits**: Uses cached result (no API calls)
3. **Suspended**: Shows maintenance page to visitors
4. **Admin Access**: /wp-admin/ always accessible (admin can still log in)

## Testing

### Verify License is Active

1. Visit your WordPress site homepage
2. You should see your normal site content
3. Check transient cache:
   - Go to **Settings → Licensing**
   - See "Cached Status" field
   - Should show "active" or "suspended"

### Force API Call

Clear the cache to test API:

1. Go to **Settings → Licensing**
2. Click "Clear Cache" button
3. Reload page
4. Plugin calls API again

### Test Maintenance Page

1. Suspend the license in admin dashboard
2. Reload WordPress site frontend
3. You should see maintenance page
4. Try accessing /wp-admin/ - you can still log in

### Check Logs

Enable debug logging to see plugin actions:

```php
// In wp-config.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
define('WP_DEBUG_DISPLAY', false);
```

Check logs in `/wp-content/debug.log`

## Advanced Configuration

### Custom API URL

In `/wp-config.php`:

```php
define('LICENSING_API_URL', 'https://your-custom-api-url.com');
```

### Custom Domain

```php
define('LICENSING_DOMAIN', 'staging.yourdomain.com');
```

### Change Cache Duration

Edit `wp-licensing-mu.php`, find:

```php
define('LICENSING_CACHE_TIME', DAY_IN_SECONDS);
```

Change `DAY_IN_SECONDS` (86400) to desired seconds:
- 1 hour: `3600`
- 12 hours: `43200`
- 1 day: `86400`
- 1 week: `604800`

### Custom Maintenance Page

Edit `wp-licensing-mu.php`, modify `licensing_get_maintenance_html()` function.

## Environment Variables

### On Hostinger

In Hostinger control panel:

1. Go to **Advanced → Environment Variables**
2. Add:
   - `LICENSING_API_URL=https://your-api-url.com`
   - `LICENSING_DOMAIN=yourdomain.com`
   - `LICENSING_KEY=your-key`

## Troubleshooting

### License key not working

**Check 1**: Verify key is saved
```php
// In WordPress admin, go to Settings → Licensing
// Should display your key
```

**Check 2**: Verify domain matches
```php
// Your domain in settings must exactly match domain in licensing system
// Case-insensitive but must be exact
echo $_SERVER['HTTP_HOST'];
```

**Check 3**: Test API manually
```bash
curl -X POST https://your-api-url.com/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{
    "domainName": "yourdomain.com",
    "licenseKey": "your-key"
  }'
```

### Maintenance page shows but license is active

1. Clear cache: **Settings → Licensing → Clear Cache**
2. Check if license is actually suspended in admin dashboard
3. Verify timestamp hasn't expired (cache time is 24 hours)

### /wp-admin/ is blocked

**This shouldn't happen** - the plugin specifically allows /wp-admin/ access.

**Solutions**:
1. Check plugin is activated: `ls -la /wp-content/mu-plugins/`
2. Verify it's named exactly `wp-licensing-mu.php` (not different name)
3. Check error log: `tail -f /wp-content/debug.log`

### Slow website after plugin activation

**This means API calls are slow**

**Solutions**:
1. Verify API server is up and responsive
2. Increase timeout in plugin: Edit `wp_remote_post` timeout from 5 to 10
3. Check network latency to API server
4. Plugin caches for 24 hours, so slow only on first visit

### Plugin not showing in Settings

**Possible issues**:
1. File not in correct location: Must be `/wp-content/mu-plugins/wp-licensing-mu.php`
2. PHP syntax error: Check error log
3. File permissions: Should be readable (644)

**Fix**:
```bash
cd /wp-content/mu-plugins/
ls -la wp-licensing-mu.php
chmod 644 wp-licensing-mu.php
```

### License suspension not working

1. Verify license is actually suspended in admin dashboard
2. Clear cache: **Settings → Licensing → Clear Cache**
3. Reload WordPress frontend
4. Check error log for API failures

## Integration with WooCommerce

The plugin works with WooCommerce. Customers will see maintenance page if license suspended.

**Note**: To allow shop access despite suspension, modify the plugin's `template_redirect` hook to exclude `/shop/` URLs.

## Multisite Installation

For WordPress Multisite, the plugin applies to all sites:

1. Upload to `/wp-content/mu-plugins/` (shared mu-plugins folder)
2. Each site can have different license key via WordPress settings
3. Each site caches independently

To use different keys per site:

```php
// In plugin, instead of:
$license_key = get_option('licensing_key');

// Use:
$license_key = get_blog_option(get_current_blog_id(), 'licensing_key');
```

## Uninstalling

Simply delete `/wp-content/mu-plugins/wp-licensing-mu.php`

The plugin will automatically stop running.

To clean up database:
```sql
DELETE FROM wp_options WHERE option_name LIKE 'licensing%';
```

## Performance Notes

- **First visit**: ~100-500ms (API call)
- **Subsequent visits**: <5ms (cache hit)
- **Cache hit rate**: ~99% (24-hour cache)
- **No impact**: On licensed sites using active, paid invoices

## Security Best Practices

1. ✅ Store license key in environment variables (not hardcoded)
2. ✅ Use HTTPS for API URL
3. ✅ Don't expose license key in client-side code
4. ✅ Keep WordPress and plugins updated
5. ✅ Use strong admin passwords
6. ✅ Monitor failed API calls in logs
7. ✅ Backup database before making changes

## Logs and Debugging

Enable debug logging:

```php
// wp-config.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
```

View logs:

```bash
tail -f /wp-content/debug.log | grep Licensing
```

Look for entries like:
```
[Licensing] API verification failed
[Licensing] No license key configured
[Licensing] License verified: active
```

## Support

- Check plugin settings page for cached status
- Review debug log for errors
- Test API manually with curl
- Verify network connectivity to API server

---

**Last Updated**: May 2026  
**Compatible**: WordPress 5.0+
