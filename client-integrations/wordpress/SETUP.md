<?php
/**
 * WordPress License Verification Setup Guide
 * 
 * INSTALLATION INSTRUCTIONS:
 * 
 * 1. UPLOAD THE MU-PLUGIN
 *    - Copy wp-licensing-mu.php to /wp-content/mu-plugins/
 *    - If mu-plugins folder doesn't exist, create it
 * 
 * 2. CONFIGURE LICENSE KEY
 *    a) Via WordPress Admin Dashboard:
 *       - Go to Settings → Licensing
 *       - Enter your license key
 *       - Click Save
 *    
 *    b) Via wp-config.php (for security):
 *       Add this line before "That's all, stop editing!":
 *       define('LICENSING_API_KEY', 'your-license-key-here');
 *       
 *       Then modify the plugin to read from this constant
 * 
 * 3. VERIFY INSTALLATION
 *    - Access your WordPress site
 *    - Check the page source (or network tab) to see verification happening
 *    - If license is valid, site should load normally
 *    - If license is suspended, you should see the maintenance page
 *    - You should still be able to access /wp-admin/ to log in
 * 
 * 4. OPTIONAL: ENVIRONMENT VARIABLES
 *    Add to your server environment or .env file:
 *    LICENSING_API_URL=http://your-licensing-server.com
 *    LICENSING_DOMAIN=yourdomain.com
 */
?>
