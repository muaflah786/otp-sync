# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-18

### Added
- Detects OTPs in new messages on Google Messages for Web.
- Smart code finder: handles `G-123456`, `123-456`, letter+digit codes; ignores amounts, balances, phone numbers, years and order IDs.
- Recognises 80+ senders (banks, wallets, shopping, social apps).
- Fills codes into single OTP boxes and "one box per digit" layouts, including inside iframes.
- Copies the code to the clipboard and shows a notification with **Fill** and **Copy** buttons.
- `Alt+Shift+O` shortcut to fill the latest code.
- Optional fully automatic filling (off by default).
- Codes expire after 2, 5 or 10 minutes.
- Settings page with a built-in code-finder tester.
