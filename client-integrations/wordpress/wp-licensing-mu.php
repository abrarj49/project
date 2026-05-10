<?php
/**
 * WordPress Must-Use Plugin: License Verification
 * 
 * Place this file in /wp-content/mu-plugins/
 * 
 * This plugin:
 * 1. Verifies license on every page load
 * 2. Caches result using WordPress Transients (24 hours)
 * 3. Displays maintenance page if license is suspended
 * 4. Allows /wp-admin/ access even when suspended
 */

if (!defined('ABSPATH')) {
  exit;
}

// Plugin header
/**
 * Plugin Name: License Verification
 * Description: Centralized licensing verification for WordPress
 * Version: 1.0.0
 * Author: Your Name
 */

/**
 * Configuration (can be set via wp-config.php or wp_options)
 */
define('LICENSING_API_URL', getenv('LICENSING_API_URL') ?: 'http://localhost:5000');
define('LICENSING_DOMAIN', getenv('LICENSING_DOMAIN') ?: $_SERVER['HTTP_HOST']);
define('LICENSING_CACHE_TIME', DAY_IN_SECONDS); // 24 hours

/**
 * Hook into early WordPress action
 * Runs before template loading so we can intercept non-admin requests
 */
add_action('plugins_loaded', 'licensing_verify_license', 5);

/**
 * Verify license and set transient
 */
function licensing_verify_license() {
  // Get license key from WordPress options
  $license_key = get_option('licensing_key');
  
  if (!$license_key) {
    // No license key configured, allow access
    error_log('[Licensing] No license key configured');
    return;
  }

  // Check cache first
  $cached_status = get_transient('licensing_status');
  
  if ($cached_status === false) {
    // Cache miss, verify license
    $status = licensing_call_api($license_key);
    
    if ($status) {
      // Cache the result
      set_transient('licensing_status', $status, LICENSING_CACHE_TIME);
    } else {
      // API call failed, default to allowing access (graceful degradation)
      error_log('[Licensing] API verification failed');
      return;
    }
  } else {
    $status = $cached_status;
  }

  // Store status in global for later use
  $GLOBALS['licensing_status'] = $status;

  // If suspended and not in admin area, trigger maintenance page
  if ($status === 'suspended' && !is_admin()) {
    add_action('template_redirect', 'licensing_show_maintenance_page', 5);
  }
}

/**
 * Call the licensing API
 * Uses WordPress HTTP API for better integration
 */
function licensing_call_api($license_key) {
  $response = wp_remote_post(LICENSING_API_URL . '/api/v1/verify', [
    'headers' => [
      'Content-Type' => 'application/json',
    ],
    'body' => wp_json_encode([
      'domainName' => LICENSING_DOMAIN,
      'licenseKey' => $license_key,
    ]),
    'timeout' => 5,
  ]);

  if (is_wp_error($response)) {
    error_log('[Licensing] API Error: ' . $response->get_error_message());
    return null;
  }

  $body = json_decode(wp_remote_retrieve_body($response), true);
  
  if (isset($body['status'])) {
    return $body['status'];
  }

  return null;
}

/**
 * Display maintenance page if license is suspended
 */
function licensing_show_maintenance_page() {
  wp_die(
    licensing_get_maintenance_html(),
    'License Suspended',
    [
      'response' => 503,
      'back_link' => false,
    ]
  );
}

/**
 * Generate maintenance page HTML
 */
function licensing_get_maintenance_html() {
  return '
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>System Maintenance</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .container {
          text-align: center;
          background: white;
          padding: 60px 40px;
          border-radius: 10px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          max-width: 500px;
        }
        
        .icon {
          font-size: 60px;
          margin-bottom: 20px;
        }
        
        h1 {
          font-size: 32px;
          color: #333;
          margin-bottom: 20px;
        }
        
        p {
          font-size: 16px;
          color: #666;
          line-height: 1.6;
          margin-bottom: 15px;
        }
        
        .contact {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e0e0e0;
          font-size: 14px;
          color: #999;
        }
        
        a {
          color: #667eea;
          text-decoration: none;
        }
        
        a:hover {
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">🔒</div>
        <h1>System Maintenance</h1>
        <p>Your site is currently undergoing maintenance or your license has been suspended.</p>
        <p>We apologize for the inconvenience.</p>
        <div class="contact">
          <p>Please contact your developer for more information.</p>
        </div>
      </div>
    </body>
    </html>
  ';
}

/**
 * Admin interface to set license key
 */
add_action('admin_menu', function () {
  add_options_page(
    'Licensing',
    'Licensing',
    'manage_options',
    'licensing-settings',
    'licensing_render_settings_page'
  );
});

function licensing_render_settings_page() {
  if (!current_user_can('manage_options')) {
    wp_die('Unauthorized');
  }

  // Handle form submission
  if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['licensing_nonce'])) {
    if (wp_verify_nonce($_POST['licensing_nonce'], 'licensing_save')) {
      $license_key = sanitize_text_field($_POST['licensing_key'] ?? '');
      update_option('licensing_key', $license_key);
      // Clear cache
      delete_transient('licensing_status');
      echo '<div class="notice notice-success"><p>License key saved successfully!</p></div>';
    }
  }

  $license_key = get_option('licensing_key');
  ?>
  <div class="wrap">
    <h1>License Settings</h1>
    <form method="POST">
      <?php wp_nonce_field('licensing_save', 'licensing_nonce'); ?>
      <table class="form-table">
        <tr>
          <th scope="row"><label for="licensing_key">License Key</label></th>
          <td>
            <input 
              type="text" 
              id="licensing_key" 
              name="licensing_key" 
              value="<?php echo esc_attr($license_key); ?>" 
              class="regular-text"
            >
            <p class="description">Enter your license key from the licensing provider.</p>
          </td>
        </tr>
      </table>
      <?php submit_button(); ?>
    </form>
    
    <hr>
    <h2>Cache Status</h2>
    <p>
      <strong>Cached Status:</strong> 
      <?php
        $cached = get_transient('licensing_status');
        echo $cached ? esc_html($cached) : 'No cache';
      ?>
    </p>
    <button class="button" onclick="location.reload()">Clear Cache</button>
  </div>
  <?php
}

/**
 * Clear cache when plugin is activated
 */
register_activation_hook(__FILE__, function () {
  delete_transient('licensing_status');
});
