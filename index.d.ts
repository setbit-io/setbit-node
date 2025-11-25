/**
 * SetBit Node.js SDK TypeScript Definitions
 */

/**
 * Configuration options for SetBit client
 */
export interface SetBitConfig {
  /**
   * Your SetBit API key (required)
   */
  apiKey: string;

  /**
   * Tags for targeting flags (optional)
   * Example: { env: 'production', app: 'api', region: 'us-east' }
   */
  tags?: Record<string, string>;

  /**
   * Custom API endpoint URL (optional)
   * Default: 'https://flags.setbit.io'
   */
  baseURL?: string;

  /**
   * Request timeout in milliseconds (optional)
   * Default: 3000
   */
  timeout?: number;

  /**
   * Suppress error logs (optional)
   * Default: true
   */
  silent?: boolean;
}

/**
 * SetBit Client for Node.js
 */
export class SetBitClient {
  /**
   * Create a new SetBit client
   * @param config - Configuration options
   * @throws {Error} If API key is missing
   */
  constructor(config: SetBitConfig);

  /**
   * Check if a flag is enabled
   *
   * Returns true if the flag is globally enabled, false otherwise.
   * For rollout flags, use variant() to check which rollout group the user is in.
   *
   * @param flagName - Name of the flag
   * @param userId - User identifier (required for analytics and billing)
   * @param defaultValue - Value to return if flag not found (default: false)
   * @returns true if enabled, false otherwise
   *
   * @example
   * ```typescript
   * const enabled = await client.enabled('new-feature', userId, false);
   * if (enabled) {
   *   // Show new feature
   * }
   * ```
   */
  enabled(flagName: string, userId: string, defaultValue?: boolean): Promise<boolean>;

  /**
   * Get the variant for an A/B test experiment or percentage rollout
   *
   * @param flagName - Name of the experiment flag
   * @param userId - User identifier (required)
   * @param defaultVariant - Default variant if flag not found (default: "control")
   * @returns Variant name (e.g., "control", "variant_a", "variant_b")
   *
   * @example
   * ```typescript
   * const variant = await client.variant('pricing-experiment', userId, 'control');
   * switch (variant) {
   *   case 'variant_a':
   *     // Show variant A
   *     break;
   *   case 'variant_b':
   *     // Show variant B
   *     break;
   *   default:
   *     // Show control
   * }
   * ```
   */
  variant(flagName: string, userId: string, defaultVariant?: string): Promise<string>;

  /**
   * Track a conversion event or user action
   *
   * @param eventName - Name of the event (e.g., "purchase", "signup", "click")
   * @param userId - User identifier (required)
   * @param options - Optional tracking options
   *
   * @example
   * ```typescript
   * // Track conversion with variant attribution (recommended for A/B tests)
   * const variant = await client.variant('pricing-experiment', userId);
   * // ... later when user converts ...
   * await client.track('purchase', userId, {
   *   flagName: 'pricing-experiment',
   *   variant: variant,
   *   metadata: { amount: 99.99, currency: 'USD' }
   * });
   *
   * // Track without flag association
   * await client.track('signup', userId, { metadata: { source: 'organic' } });
   *
   * // Track simple event
   * await client.track('button_click', userId);
   * ```
   */
  track(
    eventName: string,
    userId: string,
    options?: TrackOptions
  ): Promise<void>;

  /**
   * Track a conversion event (legacy signature)
   * @deprecated Use options object instead: track(eventName, userId, { flagName, metadata })
   */
  track(
    eventName: string,
    userId: string,
    flagName?: string | null,
    metadata?: Record<string, any> | null
  ): Promise<void>;
}

/**
 * Options for tracking events
 */
export interface TrackOptions {
  /**
   * Flag name to associate with the event
   */
  flagName?: string;

  /**
   * Variant the user was assigned to (for A/B test attribution)
   * Pass this to correctly attribute conversions to variants
   */
  variant?: string;

  /**
   * Optional metadata object
   */
  metadata?: Record<string, any>;
}

export default SetBitClient;
