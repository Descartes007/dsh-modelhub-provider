import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('..', import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, root), 'utf8');

test('bundle manifest exports Host, Client, icon, locale and patch', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.name, '@modelhub/dsh-modelhub-provider');
  assert.equal(pkg.exports['.'], './index.js');
  assert.equal(pkg.exports['./client'], './client.js');
  assert.equal(pkg.exports['./icon'], './icon.svg');
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json');
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh.client.platform, 'web');
  for (const file of ['index.js', 'client.js', 'icon.svg', 'cordis.patch.yml', 'lib/catalog.js', 'data/model-context.json', 'locale/zh.json']) {
    assert.ok(pkg.files.some((pattern) => pattern === file || (pattern.includes('*') && file.startsWith(pattern.split('*')[0]))), `${file} is packaged`);
  }
});

test('manifest declares the repository address', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.repository?.type, 'git');
  assert.equal(pkg.repository?.url, 'https://github.com/Descartes007/dsh-modelhub-provider.git');
});

test('patch inserts the fixed provider row and carries no key', () => {
  const patch = read('cordis.patch.yml');
  assert.match(patch, /id:\s*modelhub/);
  assert.match(patch, /name:\s*'@modelhub\/dsh-modelhub-provider'/);
  assert.doesNotMatch(patch, /sk-[A-Za-z0-9_-]{8,}/);
});

test('client module id equals the package name and locales carry metadata', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(read('client.js').includes(`id: '${pkg.name}'`));
  for (const lang of ['zh', 'en']) {
    const locale = JSON.parse(read(`locale/${lang}.json`));
    assert.equal(locale.meta.title, 'ModelHub');
    assert.ok(locale.meta.description.length > 10);
  }
});

test('icon is an SVG with the solar ModelHub logo under the size limit', () => {
  const icon = fs.readFileSync(new URL('icon.svg', root));
  const text = icon.toString('utf8');
  assert.ok(icon.length > 100 && icon.length <= 256 * 1024);
  assert.match(text, /<svg[\s>]/);
  assert.match(text, /aria-label="ModelHub"/);
  assert.match(text, /<image href="data:image\/png;base64,/);
  assert.doesNotMatch(text, /shape-rendering="crispEdges"/);
});
