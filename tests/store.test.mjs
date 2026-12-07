import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_APPS, DEFAULT_ICON, DEFAULT_BANNER } from '../src/data/defaultApp.js';

test('DEFAULT_APPS starts empty and fallback assets are defined', () => {
  assert.ok(Array.isArray(DEFAULT_APPS));
  assert.equal(DEFAULT_APPS.length, 0);
  assert.ok(DEFAULT_ICON.startsWith('data:image/svg+xml'));
  assert.ok(DEFAULT_BANNER.startsWith('data:image/svg+xml'));
});
