import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('n8n-nodes-sorgera metadata, node descriptors, and templates align with unified release and zero em-dashes', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'n8n-nodes-sorgera');
  assert.ok(pkg.keywords.includes('n8n-community-node-package'));
  assert.match(pkg.description, /v3\.1\.2/);
  assert.equal(pkg.description.includes('\u2014'), false);

  const readme = fs.readFileSync(path.join(PKG_DIR, 'README.md'), 'utf8');
  assert.equal(readme.includes('\u2014'), false, 'README.md must contain zero em-dashes');
  assert.match(readme, /v3\.1\.2/);
  assert.match(readme, /v1\.1\.6/);
  assert.match(readme, /v1\.1\.3 \(GitHub\)/);
  assert.match(readme, /v1\.3\.0/);
  assert.match(readme, /15 tools/);
  assert.match(readme, /render_invoice_pdf/);
  assert.match(readme, /\/white-label/);
  assert.match(readme, /\/partners/);

  const nodeTs = fs.readFileSync(path.join(PKG_DIR, 'nodes', 'Sorgera', 'Sorgera.node.ts'), 'utf8');
  assert.equal(nodeTs.includes('\u2014'), false);
  assert.match(nodeTs, /13 Langs incl\. ar-en RTL/);

  const templatesDir = path.join(PKG_DIR, 'templates');
  for (const tplFile of fs.readdirSync(templatesDir).filter((f) => f.endsWith('.json'))) {
    const raw = fs.readFileSync(path.join(templatesDir, tplFile), 'utf8');
    assert.equal(raw.includes('\u2014'), false, `${tplFile} must contain zero em-dashes`);
    const parsed = JSON.parse(raw);
    assert.ok(Array.isArray(parsed.nodes) && parsed.nodes.length >= 2);
  }
});
