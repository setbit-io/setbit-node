/**
 * SetBit Node.js SDK Example
 *
 * To run this example:
 * 1. Set your API key: export SETBIT_API_KEY="pk_your_api_key"
 * 2. Run: node example.js
 */

const SetBitClient = require('./index');

async function main() {
  // Get API key from environment variable
  const apiKey = process.env.SETBIT_API_KEY;
  if (!apiKey) {
    console.error('Error: SETBIT_API_KEY environment variable not set');
    console.error('Usage: SETBIT_API_KEY="pk_your_key" node example.js');
    process.exit(1);
  }

  // Initialize the SetBit client with tags
  const client = new SetBitClient({
    apiKey: apiKey,
    tags: {
      env: 'production',
      app: 'example-app',
      region: 'us-east'
    },
    silent: false // Show errors for demo purposes
  });

  // Simulate a user ID (in production, this would come from your auth system)
  const userId = 'user_12345';

  console.log('SetBit Node.js SDK Example');
  console.log('=========================\n');

  try {
    // Example 1: Check a boolean feature flag
    console.log('1. Boolean Feature Flag');
    console.log('   Checking "new-checkout" flag...');
    const newCheckoutEnabled = await client.enabled('new-checkout', userId, false);
    if (newCheckoutEnabled) {
      console.log('   ✓ New checkout is enabled for this user');
      // showNewCheckout();
    } else {
      console.log('   ✗ New checkout is disabled, using old version');
      // showOldCheckout();
    }
    console.log();

    // Example 2: A/B Testing with variants
    console.log('2. A/B Testing Experiment');
    console.log('   Getting variant for "pricing-experiment"...');
    const variant = await client.variant('pricing-experiment', userId, 'control');
    switch (variant) {
      case 'variant_a':
        console.log('   → User assigned to Variant A ($99 pricing)');
        // showPrice99();
        break;
      case 'variant_b':
        console.log('   → User assigned to Variant B ($149 pricing)');
        // showPrice149();
        break;
      default:
        console.log('   → User assigned to Control ($129 pricing)');
        // showPrice129();
    }
    console.log();

    // Example 3: Percentage rollout
    console.log('3. Percentage Rollout');
    console.log('   Checking "api-v2-rollout" (50% gradual rollout)...');
    const rolloutVariant = await client.variant('api-v2-rollout', userId, 'v1');
    if (rolloutVariant === 'v2') {
      console.log('   → User is in the 50% rollout group, using API v2');
      // useAPIv2();
    } else {
      console.log('   → User is using API v1 (stable)');
      // useAPIv1();
    }
    console.log();

    // Example 4: Track conversion events
    console.log('4. Conversion Tracking');
    console.log('   Tracking a purchase event...');
    await client.track('purchase', userId, 'pricing-experiment', {
      amount: 99.99,
      currency: 'USD',
      plan: 'starter',
      items: 3
    });
    console.log('   ✓ Purchase event tracked successfully');
    console.log();

    // Example 5: Track simple event without metadata
    console.log('5. Simple Event Tracking');
    console.log('   Tracking button click...');
    await client.track('cta_clicked', userId);
    console.log('   ✓ Button click tracked');
    console.log();

    // Example 6: Fail-open behavior demonstration
    console.log('6. Fail-Open Design');
    console.log('   Checking non-existent flag with default=true...');
    const fallback = await client.enabled('non-existent-flag', userId, true);
    if (fallback) {
      console.log('   ✓ Returns true (default value) when flag doesn\'t exist');
      console.log('   → This ensures your app keeps working even if flags are missing');
    }
    console.log();

    // Example 7: Multiple flag checks for a feature
    console.log('7. Composite Feature Checks');
    const betaAccess = await client.enabled('beta-access', userId, false);
    const advancedFeatures = await client.enabled('advanced-features', userId, false);

    console.log(`   Beta Access: ${betaAccess}`);
    console.log(`   Advanced Features: ${advancedFeatures}`);

    if (betaAccess && advancedFeatures) {
      console.log('   → User has full beta access with advanced features');
    } else if (betaAccess) {
      console.log('   → User has basic beta access');
    } else {
      console.log('   → User on stable release');
    }
    console.log();

    console.log('Example completed successfully!');
    console.log('\nNext steps:');
    console.log('- Visit https://setbit.io to create and manage your feature flags');
    console.log('- View analytics and A/B test results in the dashboard');
    console.log('- Integrate these patterns into your Node.js application');

  } catch (error) {
    console.error('\n❌ Error running example:', error.message);
    process.exit(1);
  }
}

// Run the example
main();
