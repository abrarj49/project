<?php
/**
 * Standalone License Verification Script (PHP)
 * 
 * For use in non-WordPress PHP applications
 * Place this file at the very top of your index.php or entry point
 * 
 * USAGE:
 * At the TOP of your index.php, before any output:
 * 
 * require_once 'license-check.php';
 * 
 * Configure:
 * - Set LICENSING_API_URL
 * - Set LICENSING_DOMAIN
 * - Set LICENSING_KEY
 */

// Prevent direct file access
if (!defined('LICENSING_SCRIPT_LOADED')) {
  define('LICENSING_SCRIPT_LOADED', true);
  
  // Configuration
  define('LICENSING_API_URL', getenv('LICENSING_API_URL') ?: 'http://localhost:5000');
  define('LICENSING_DOMAIN', getenv('LICENSING_DOMAIN') ?: $_SERVER['HTTP_HOST']);
  define('LICENSING_KEY', getenv('LICENSING_KEY') ?: '');
  define('LICENSING_CACHE_TIME', 3600); // Cache for 1 hour (duration of session)

  /**
   * Start session if not already started
   */
  if (session_status() === PHP_SESSION_NONE) {
    session_start();
  }

  /**
   * Check license status (called on every request)
   */
  function licensing_verify() {
    // If no license key configured, allow access
    if (!LICENSING_KEY) {
      return;
    }

    // Check session cache first
    if (isset($_SESSION['licensing_status']) && isset($_SESSION['licensing_timestamp'])) {
      $age = time() - $_SESSION['licensing_timestamp'];
      
      if ($age < LICENSING_CACHE_TIME) {
        $status = $_SESSION['licensing_status'];
        
        // If suspended, stop execution
        if ($status === 'suspended') {
          licensing_die();
        }
        
        return;
      }
    }

    // Cache miss or expired, verify with API
    $status = licensing_call_api();
    
    if ($status) {
      // Cache in session
      $_SESSION['licensing_status'] = $status;
      $_SESSION['licensing_timestamp'] = time();
      
      // If suspended, stop execution immediately
      if ($status === 'suspended') {
        licensing_die();
      }
    }
  }

  /**
   * Call the licensing verification API
   * Uses cURL for HTTP request
   */
  function licensing_call_api() {
    $payload = [
      'domainName' => LICENSING_DOMAIN,
      'licenseKey' => LICENSING_KEY,
    ];

    try {
      $curl = curl_init();
      
      curl_setopt_array($curl, [
        CURLOPT_URL => LICENSING_API_URL . '/api/v1/verify',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 5,
        CURLOPT_CUSTOMREQUEST => 'POST',
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode($payload),
      ]);

      $response = curl_exec($curl);
      $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
      $error = curl_error($curl);
      
      curl_close($curl);

      if ($error) {
        error_log("[Licensing] cURL Error: {$error}");
        return null;
      }

      if ($httpCode !== 200) {
        error_log("[Licensing] API HTTP {$httpCode}");
        return null;
      }

      $data = json_decode($response, true);
      
      if (isset($data['status'])) {
        return $data['status'];
      }

      return null;
    } catch (Exception $e) {
      error_log("[Licensing] Exception: " . $e->getMessage());
      return null;
    }
  }

  /**
   * Display maintenance page and stop execution
   */
  function licensing_die() {
    // Set HTTP status header
    http_response_code(503);
    
    // Clear any output buffering
    while (ob_get_level()) {
      ob_end_clean();
    }

    // Output maintenance page
    die(licensing_get_html());
  }

  /**
   * Generate maintenance page HTML
   */
  function licensing_get_html() {
    return <<<'HTML'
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
          padding: 20px;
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
          font-weight: 700;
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
          font-weight: 500;
        }
        
        a:hover {
          text-decoration: underline;
        }
        
        .status-code {
          font-size: 12px;
          color: #ccc;
          margin-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">🔒</div>
        <h1>System Maintenance</h1>
        <p>Your website is currently undergoing maintenance or your license has been suspended.</p>
        <p>We apologize for the inconvenience and will be back online shortly.</p>
        <div class="contact">
          <p>If you have any questions, please contact us at:</p>
          <p><a href="mailto:support@example.com">support@example.com</a></p>
        </div>
        <div class="status-code">HTTP/503 Service Unavailable</div>
      </div>
    </body>
    </html>
    HTML;
  }

  // Run verification
  licensing_verify();
}
