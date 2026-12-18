# Contributing to OTP Sync

Thanks for helping! The most valuable contribution is **real OTP message formats** from banks and apps around the world.

## Add an OTP message format
1. **Change the digits** and remove any personal info (names, account numbers).
2. Add it to `tests/otp.test.js` as `['message text', 'expected code', 'expected source or null']`.
3. Run `npm test` (Node 18+, no install needed). If it fails, improve `extension/otp.js` until all tests pass.
4. Open a pull request.

## Project layout
| File | What it does |
|---|---|
| `extension/otp.js` | Finds the code in a message (shared with the tests) |
| `extension/messages.js` | Watches Google Messages for Web for new messages |
| `extension/fill.js` | Types the code into the OTP box on a page |
| `extension/background.js` | Notifications, clipboard, shortcut, auto-fill |
| `extension/popup.*`, `extension/options.*` | The popup and Settings page |

## Ground rules
- **No network requests.** OTP Sync must never send codes or messages anywhere.
- Never auto-submit forms. The user stays in control.
- Keep it simple enough for anyone to read and audit.

## Development setup
```bash
git clone https://github.com/muaflah786/otp-sync.git
cd otp-sync
npm test
```
Then load the `extension/` folder at `chrome://extensions` → **Load unpacked**.

## Releasing (maintainers)
1. Bump `version` in `extension/manifest.json` and `package.json`, and update `CHANGELOG.md`.
2. Publish a release on GitHub with tag `vX.Y.Z` (or push the tag). The Release workflow builds the zip and attaches it.
