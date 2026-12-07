import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_APPS } from '../src/data/defaultApp.js';

test('DEFAULT_APPS contains 1 valid preview app matching Firestore schema', () => {
  assert.equal(DEFAULT_APPS.length, 1);
  const app = DEFAULT_APPS[0];

  assert.equal(typeof app.name, 'string');
  assert.ok(['Games', 'Tools'].includes(app.category));
  assert.ok(Array.isArray(app.media) && app.media.length > 0);
  assert.equal(typeof app.version, 'string');
  assert.equal(typeof app.apkSize, 'string');
  assert.equal(typeof app.isFeatured, 'boolean');
  assert.equal(typeof app.createdAt, 'number');
  assert.ok(Array.isArray(app.screenshots));
  for (const shot of app.screenshots) {
    assert.ok(['9:16', '16:9'].includes(shot.ratio));
    assert.ok(shot.url.length > 0);
  }
});
