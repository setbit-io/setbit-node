/**
 * SetBit Node.js SDK Tests
 * Run with: node --test
 */

const { test, describe, mock } = require('node:test');
const assert = require('node:assert');
const SetBitClient = require('./index');

describe('SetBitClient', () => {
  describe('constructor', () => {
    test('should create client with valid config', () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key',
        tags: { env: 'test' }
      });

      assert.strictEqual(client.apiKey, 'pk_test_key');
      assert.deepStrictEqual(client.tags, { env: 'test' });
      assert.strictEqual(client.baseURL, 'https://flags.setbit.io');
    });

    test('should throw error if API key is missing', () => {
      assert.throws(
        () => new SetBitClient({}),
        /API key is required/
      );
    });

    test('should accept custom baseURL', () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key',
        baseURL: 'https://custom.example.com'
      });

      assert.strictEqual(client.baseURL, 'https://custom.example.com');
    });

    test('should accept custom timeout', () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key',
        timeout: 5000
      });

      assert.strictEqual(client.timeout, 5000);
    });

    test('should default to silent mode', () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key'
      });

      assert.strictEqual(client.silent, true);
    });
  });

  describe('enabled()', () => {
    test('should return default value if userId is missing', async () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key'
      });

      const result = await client.enabled('test-flag', '', true);
      assert.strictEqual(result, true);
    });

    test('should return default value on request error', async () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key',
        baseURL: 'http://invalid-domain-that-does-not-exist.local'
      });

      const result = await client.enabled('test-flag', 'user123', false);
      assert.strictEqual(result, false);
    });
  });

  describe('variant()', () => {
    test('should return default variant if userId is missing', async () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key'
      });

      const result = await client.variant('test-flag', '', 'control');
      assert.strictEqual(result, 'control');
    });

    test('should return default variant on request error', async () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key',
        baseURL: 'http://invalid-domain-that-does-not-exist.local'
      });

      const result = await client.variant('test-flag', 'user123', 'control');
      assert.strictEqual(result, 'control');
    });
  });

  describe('track()', () => {
    test('should not throw if userId is missing', async () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key'
      });

      await assert.doesNotReject(
        async () => await client.track('event', '', 'flag', { key: 'value' })
      );
    });

    test('should not throw on request error', async () => {
      const client = new SetBitClient({
        apiKey: 'pk_test_key',
        baseURL: 'http://invalid-domain-that-does-not-exist.local'
      });

      await assert.doesNotReject(
        async () => await client.track('event', 'user123', 'flag', { key: 'value' })
      );
    });
  });
});
