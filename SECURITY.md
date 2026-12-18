# Security Policy

OTP Sync handles one-time passwords, so security reports are taken seriously.

## Supported versions

Only the latest release receives fixes.

## Reporting a vulnerability

**Please do not open a public issue.**
Use GitHub's private reporting instead: **Security → Report a vulnerability** on this repository.

Please include steps to reproduce and the impact. You'll get a reply within 72 hours.

## Security design

- No network access: CI fails if any network API appears in the extension.
- Message text is never stored; only the latest code, in session memory, for a few minutes.
- Codes are only accepted from the `messages.google.com` tab (checked by sender URL).
- Forms are never submitted automatically.
- Access to all websites is optional and off by default.
