// Checks extension/manifest.json is valid and (optionally) matches a release tag.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'extension');
const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const fail = (msg) => { console.error('✗ ' + msg); process.exit(1); };

if (m.manifest_version !== 3) fail('manifest_version must be 3');
for (const key of ['name', 'version', 'description']) if (!m[key]) fail(`missing "${key}"`);
if (m.description.length > 132) fail('description must be 132 characters or fewer (Chrome Web Store limit)');

const files = [m.background.service_worker, m.action.default_popup, m.options_page,
  ...Object.values(m.icons), ...m.content_scripts.flatMap((c) => c.js)];
for (const f of files) if (!fs.existsSync(path.join(dir, f))) fail(`file not found: ${f}`);

const tag = process.argv[2];
if (tag && tag !== m.version) fail(`tag v${tag} does not match manifest version ${m.version}`);

const pkg = require('../package.json');
if (pkg.version !== m.version) fail(`package.json version ${pkg.version} does not match manifest ${m.version}`);

console.log(`✓ manifest OK – ${m.name} v${m.version}`);
