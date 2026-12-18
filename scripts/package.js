// Builds dist/otp-sync-vX.Y.Z.zip from the extension folder (no dependencies).
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const { version } = require('../extension/manifest.json');
const out = path.join(root, 'dist', `otp-sync-v${version}.zip`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.rmSync(out, { force: true });
execFileSync('zip', ['-rq', '-X', out, '.', '-x', '.*'], { cwd: path.join(root, 'extension'), stdio: 'inherit' });
console.log('✓ built ' + path.relative(root, out));
