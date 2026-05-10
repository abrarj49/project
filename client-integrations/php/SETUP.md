<?php
/**
 * PHP License Verification Setup Guide
 * 
 * INSTALLATION INSTRUCTIONS:
 * 
 * 1. PLACE THE SCRIPT
 *    - Copy license-check.php to your web root or a reachable directory
 *    - For example: /app/license-check.php or /includes/license-check.php
 * 
 * 2. CONFIGURE YOUR INDEX.PHP
 *    - Open your index.php (or main entry point)
 *    - Add this line at the VERY TOP, before ANY output:
 * 
 *    <?php
 *    require_once __DIR__ . '/license-check.php';
 *    // Rest of your code...
 * 
 *    IMPORTANT: This must be BEFORE:
 *    - Any echo or print statements
 *    - Any HTML output
 *    - Any file includes (except other PHP configs)
 * 
 * 3. CONFIGURE ENVIRONMENT VARIABLES
 *    Set these in your server environment, .env file, or PHP configuration:
 * 
 *    LICENSING_API_URL=http://your-licensing-server.com
 *    LICENSING_DOMAIN=yourdomain.com
 *    LICENSING_KEY=your-license-key-here
 * 
 *    OR set them in your index.php before requiring license-check.php:
 * 
 *    <?php
 *    define('LICENSING_API_URL', 'http://your-server.com');
 *    define('LICENSING_DOMAIN', 'yourdomain.com');
 *    define('LICENSING_KEY', 'your-key-here');
 *    
 *    require_once 'license-check.php';
 * 
 * 4. VERIFY INSTALLATION
 *    - Visit your website
 *    - If license is valid: site loads normally
 *    - If license is suspended: maintenance page displays
 *    - Check PHP error_log for debugging if needed
 * 
 * 5. TROUBLESHOOTING
 * 
 *    a) Session not starting?
 *       - Ensure sessions are enabled on your server
 *       - Check php.ini for session settings
 * 
 *    b) API call timeout?
 *       - Increase CURL timeout value (currently 5 seconds)
 *       - Check firewall rules to ensure server can reach licensing API
 * 
 *    c) License key not found?
 *       - Verify LICENSING_KEY environment variable is set correctly
 *       - Check error_log: tail -f /var/log/php-errors.log
 * 
 *    d) Maintenance page not showing?
 *       - Ensure license-check.php is required at TOP of index.php
 *       - Verify no output is sent before require_once
 *       - Check browser's HTTP status code (should be 503)
 */
?>
