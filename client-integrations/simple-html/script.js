/**
 * License Verification System - JavaScript
 * Frontend for verifying software licenses
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
    CACHE_KEY: 'licenseVerificationCache',
    CACHE_EXPIRY: 30 * 60 * 1000, // 30 minutes in milliseconds
    API_TIMEOUT: 10000, // 10 seconds
};

// ============================================================================
// CACHE MANAGEMENT
// ============================================================================

class LicenseCache {
    constructor() {
        this.data = this.load();
    }

    load() {
        try {
            const cached = localStorage.getItem(CONFIG.CACHE_KEY);
            return cached ? JSON.parse(cached) : {};
        } catch (e) {
            console.error('Failed to load cache:', e);
            return {};
        }
    }

    save() {
        try {
            localStorage.setItem(CONFIG.CACHE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.error('Failed to save cache:', e);
        }
    }

    get(domain, licenseKey) {
        const key = this.generateKey(domain, licenseKey);
        const cached = this.data[key];

        if (!cached) return null;

        // Check if expired
        if (Date.now() - cached.timestamp > CONFIG.CACHE_EXPIRY) {
            delete this.data[key];
            this.save();
            return null;
        }

        return cached.result;
    }

    set(domain, licenseKey, result) {
        const key = this.generateKey(domain, licenseKey);
        this.data[key] = {
            result,
            timestamp: Date.now(),
        };
        this.save();
    }

    generateKey(domain, licenseKey) {
        return `${domain}|${licenseKey}`;
    }

    clear() {
        this.data = {};
        this.save();
    }

    count() {
        return Object.keys(this.data).length;
    }

    getSize() {
        return new Blob([JSON.stringify(this.data)]).size;
    }

    forEach(callback) {
        Object.entries(this.data).forEach(callback);
    }
}

// Initialize cache
const cache = new LicenseCache();

// ============================================================================
// DOM ELEMENTS
// ============================================================================

const form = document.getElementById('verifyForm');
const domainInput = document.getElementById('domainName');
const licenseKeyInput = document.getElementById('licenseKey');
const apiUrlInput = document.getElementById('apiUrl');
const resultsSection = document.getElementById('resultsSection');
const successResult = document.getElementById('successResult');
const errorResult = document.getElementById('errorResult');
const spinner = document.getElementById('spinner');

// ============================================================================
// EVENT LISTENERS
// ============================================================================

form.addEventListener('submit', handleVerification);

// ============================================================================
// MAIN FUNCTIONS
// ============================================================================

/**
 * Handle license verification form submission
 */
async function handleVerification(e) {
    e.preventDefault();

    const domain = domainInput.value.trim().toLowerCase();
    const licenseKey = licenseKeyInput.value.trim();
    const apiUrl = apiUrlInput.value.trim() || 'http://localhost:5000';

    // Validate inputs
    if (!domain || !licenseKey) {
        showError('Please fill in all required fields');
        return;
    }

    // Show spinner
    spinner.style.display = 'inline-block';

    try {
        // Check cache first
        const cachedResult = cache.get(domain, licenseKey);
        if (cachedResult) {
            displayResult(cachedResult, domain, true);
            spinner.style.display = 'none';
            updateCacheStats();
            return;
        }

        // Make API request
        const response = await verifyLicenseAPI(domain, licenseKey, apiUrl);

        // Cache the result
        cache.set(domain, licenseKey, response);

        // Display result
        displayResult(response, domain, false);
        updateCacheStats();
    } catch (error) {
        console.error('Verification error:', error);
        displayErrorResult(error.message, domain);
    } finally {
        spinner.style.display = 'none';
    }
}

/**
 * Make API request to verify license
 */
async function verifyLicenseAPI(domain, licenseKey, apiUrl) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), CONFIG.API_TIMEOUT);

    try {
        const response = await fetch(`${apiUrl}/api/v1/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                domainName: domain,
                licenseKey: licenseKey,
            }),
            signal: controller.signal,
        });

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('License not found. Please check your domain and license key.');
            } else if (response.status === 429) {
                throw new Error('Too many requests. Please try again later.');
            } else {
                throw new Error(`Server error: ${response.status}`);
            }
        }

        const data = await response.json();
        return data;
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Request timeout. API server may be unreachable.');
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
}

/**
 * Display successful verification result
 */
function displayResult(result, domain, fromCache) {
    resultsSection.style.display = 'block';
    successResult.style.display = 'block';
    errorResult.style.display = 'none';

    const statusText = result.status === 'active' ? 'Active' : 'Suspended';
    document.getElementById('successMessage').textContent =
        result.message || `Your license is ${statusText} and ready to use. ${fromCache ? '(Cached result)' : ''}`;

    document.getElementById('resultDomain').textContent = domain;
    document.getElementById('resultStatus').textContent = statusText;
    document.getElementById('resultStatus').className = `value badge ${
        result.status === 'active' ? 'badge-success' : 'badge-error'
    }`;

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Display error result
 */
function displayErrorResult(errorMessage, domain) {
    resultsSection.style.display = 'block';
    successResult.style.display = 'none';
    errorResult.style.display = 'block';

    document.getElementById('errorMessage').textContent =
        errorMessage || 'License verification failed. Please try again.';

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Show error message
 */
function showError(message) {
    alert(message);
}

/**
 * Reset form to initial state
 */
function resetForm() {
    form.reset();
    resultsSection.style.display = 'none';
    successResult.style.display = 'none';
    errorResult.style.display = 'none';
    domainInput.focus();
}

/**
 * Clear license cache
 */
function clearCache() {
    if (confirm('Are you sure you want to clear the license cache? This will remove all cached verifications.')) {
        cache.clear();
        updateCacheStats();
        showSuccess('Cache cleared successfully');
    }
}

/**
 * Update cache statistics display
 */
function updateCacheStats() {
    const count = cache.count();
    const size = cache.getSize();

    document.getElementById('cacheCount').textContent = count;
    document.getElementById('cacheSize').textContent = formatBytes(size);
}

/**
 * Format bytes to human readable format
 */
function formatBytes(bytes) {
    if (bytes === 0) return '0 bytes';

    const k = 1024;
    const sizes = ['bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Show success message
 */
function showSuccess(message) {
    alert(message);
}

/**
 * Show configuration dialog
 */
function showConfig() {
    const currentUrl = apiUrlInput.value;
    const newUrl = prompt('Enter API Server URL:', currentUrl);

    if (newUrl !== null && newUrl.trim()) {
        apiUrlInput.value = newUrl.trim();
    }
}

/**
 * Show help dialog
 */
function showHelp() {
    const helpText = `
LICENSE VERIFICATION HELP

How to verify your license:
1. Enter your domain name (the domain where you deployed the software)
2. Enter your license key (a 36-character UUID)
3. Click "Verify License"
4. Results are cached for 30 minutes

API Server URL:
- Default: http://localhost:5000
- Click "Settings" to change it

Troubleshooting:
• License not found? Check spelling and case sensitivity
• Connection error? Verify the API server is running
• Cached results? Click "Clear Cache" to force refresh

Contact support if you need help!
    `;

    alert(helpText);
}

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    updateCacheStats();
    domainInput.focus();

    // Pre-fill API URL from localStorage if available
    const savedApiUrl = localStorage.getItem('apiUrl');
    if (savedApiUrl) {
        apiUrlInput.value = savedApiUrl;
    }

    // Auto-save API URL when changed
    apiUrlInput.addEventListener('change', () => {
        localStorage.setItem('apiUrl', apiUrlInput.value);
    });
});

// ============================================================================
// KEYBOARD SHORTCUTS
// ============================================================================

document.addEventListener('keydown', (e) => {
    // Ctrl+K to clear cache
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        clearCache();
    }

    // Ctrl+R to reset form
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        resetForm();
    }
});
