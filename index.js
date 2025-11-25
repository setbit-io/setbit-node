/**
 * SetBit Node.js SDK
 * Official Node.js client for SetBit feature flags and A/B testing
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');

const DEFAULT_BASE_URL = 'https://flags.setbit.io';
const DEFAULT_TIMEOUT = 3000;

/**
 * SetBit Client for Node.js
 */
class SetBitClient {
  /**
   * Create a new SetBit client
   * @param {Object} config - Configuration options
   * @param {string} config.apiKey - Your SetBit API key (required)
   * @param {Object} [config.tags] - Tags for targeting flags (e.g., {env: 'prod', app: 'api'})
   * @param {string} [config.baseURL] - Custom API endpoint URL
   * @param {number} [config.timeout] - Request timeout in milliseconds (default: 3000)
   * @param {boolean} [config.silent] - Suppress error logs (default: true)
   */
  constructor(config) {
    if (!config || !config.apiKey) {
      throw new Error('API key is required');
    }

    this.apiKey = config.apiKey;
    this.tags = config.tags || {};
    this.baseURL = config.baseURL || DEFAULT_BASE_URL;
    this.timeout = config.timeout || DEFAULT_TIMEOUT;
    this.silent = config.silent !== false; // Default to true (silent)
  }

  /**
   * Make an HTTP request
   * @private
   */
  _request(path, options = {}) {
    return new Promise((resolve, reject) => {
      const url = new URL(path, this.baseURL);
      const isHttps = url.protocol === 'https:';
      const client = isHttps ? https : http;

      const reqOptions = {
        hostname: url.hostname,
        port: url.port || (isHttps ? 443 : 80),
        path: url.pathname + url.search,
        method: options.method || 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'SetBit-Node/0.1.0',
          ...options.headers
        },
        timeout: this.timeout
      };

      const req = client.request(reqOptions, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsed);
            } else {
              reject(new Error(parsed.error || `HTTP ${res.statusCode}`));
            }
          } catch (err) {
            reject(new Error('Invalid JSON response'));
          }
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      if (options.body) {
        req.write(JSON.stringify(options.body));
      }

      req.end();
    });
  }

  /**
   * Log errors if not in silent mode
   * @private
   */
  _logError(message, error) {
    if (!this.silent) {
      console.error(`[SetBit] ${message}:`, error.message);
    }
  }

  /**
   * Check if a flag is enabled
   * @param {string} flagName - Name of the flag
   * @param {string} userId - User identifier (required for analytics and billing)
   * @param {boolean} defaultValue - Default value if flag not found or error occurs
   * @returns {boolean} - true if enabled, false otherwise
   */
  async enabled(flagName, userId, defaultValue = false) {
    if (!userId) {
      this._logError('User ID is required', new Error('Missing userId parameter'));
      return defaultValue;
    }

    try {
      const params = new URLSearchParams({
        user_id: userId,
        ...this.tags
      });

      const response = await this._request(`/api/flags/${flagName}/enabled?${params}`);
      return response.enabled || defaultValue;
    } catch (error) {
      this._logError(`Failed to check flag "${flagName}"`, error);
      return defaultValue;
    }
  }

  /**
   * Get the variant for an A/B test or percentage rollout
   * @param {string} flagName - Name of the flag
   * @param {string} userId - User identifier (required)
   * @param {string} defaultVariant - Default variant if flag not found (e.g., "control")
   * @returns {string} - Variant name
   */
  async variant(flagName, userId, defaultVariant = 'control') {
    if (!userId) {
      this._logError('User ID is required', new Error('Missing userId parameter'));
      return defaultVariant;
    }

    try {
      const params = new URLSearchParams({
        user_id: userId,
        ...this.tags
      });

      const response = await this._request(`/api/flags/${flagName}/variant?${params}`);
      return response.variant || defaultVariant;
    } catch (error) {
      this._logError(`Failed to get variant for "${flagName}"`, error);
      return defaultVariant;
    }
  }

  /**
   * Track a conversion event or user action
   * @param {string} eventName - Name of the event (e.g., "purchase", "signup")
   * @param {string} userId - User identifier (required)
   * @param {Object} [options] - Optional tracking options
   * @param {string} [options.flagName] - Flag name to associate with event
   * @param {string} [options.variant] - Variant the user was assigned to (for A/B test attribution)
   * @param {Object} [options.metadata] - Optional metadata object
   * @returns {Promise<void>}
   */
  async track(eventName, userId, options = {}) {
    if (!userId) {
      this._logError('User ID is required for tracking', new Error('Missing userId parameter'));
      return;
    }

    // Support legacy signature: track(eventName, userId, flagName, metadata)
    if (typeof options === 'string') {
      const flagName = options;
      const metadata = arguments[3] || null;
      options = { flagName, metadata };
    }

    try {
      const body = {
        event_name: eventName,
        user_id: userId,
        tags: this.tags
      };

      if (options.flagName) {
        body.flag_name = options.flagName;
      }

      if (options.variant) {
        body.variant = options.variant;
      }

      if (options.metadata) {
        body.metadata = options.metadata;
      }

      await this._request('/api/track', {
        method: 'POST',
        body
      });
    } catch (error) {
      this._logError(`Failed to track event "${eventName}"`, error);
    }
  }
}

module.exports = SetBitClient;
module.exports.SetBitClient = SetBitClient;
module.exports.default = SetBitClient;
