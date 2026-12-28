import test from 'node:test';
import assert from 'node:assert/strict';
import { consoleLinks, resolveSites } from '../lib/sites.js';

test('the default gateway is https://modelhub.crabcrab.cc', () => {
  const [site] = resolveSites({});
  assert.equal(site.baseURL, 'https://modelhub.crabcrab.cc');
  assert.equal(site.consoleURL, 'https://modelhub.crabcrab.cc');
  assert.equal(consoleLinks(site).keys, 'https://modelhub.crabcrab.cc/keys');
  assert.equal(consoleLinks(site).pricing, 'https://modelhub.crabcrab.cc/pricing');
});

test('MODELHUB_BASE_URL and the consoleURL config override the default', () => {
  const [fromEnv] = resolveSites({}, { MODELHUB_BASE_URL: 'https://gateway.example.com/v1/' });
  assert.equal(fromEnv.baseURL, 'https://gateway.example.com');
  const [configured] = resolveSites({
    sites: { modelhub: { baseURL: 'https://api.example.com', consoleURL: 'https://console.example.com/' } },
  });
  assert.equal(configured.baseURL, 'https://api.example.com');
  assert.equal(consoleLinks(configured).console, 'https://console.example.com');
});
