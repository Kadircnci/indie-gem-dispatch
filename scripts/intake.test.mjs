import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';
test('private admin page has no tracking and is excluded from sitemap',()=>{const page=fs.readFileSync('public/admin.html','utf8');assert.ok(page.includes('noindex,nofollow'));assert.ok(!page.includes('/analytics.js'));assert.ok(!fs.readFileSync('public/sitemap.xml','utf8').includes('/admin'));});
