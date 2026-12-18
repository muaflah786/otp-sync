# Privacy Policy – OTP Sync

_Last updated: December 2026_

OTP Sync is designed to collect **nothing**.

## What the extension reads
- **Google Messages for Web** (`messages.google.com`): the extension reads new messages shown in this tab, on your own computer, to find one-time codes.
- **The page you're on**, only when you fill a code (popup button, notification button, `Alt+Shift+O`, or the optional auto-fill setting) and only to find the OTP box and type the code into it.

## What it stores
- Only the **latest code**, the **name of the app** that sent it (e.g. "Amazon") and the **time** it arrived.
- Stored in Chrome's in-memory session storage. Deleted after 2–10 minutes (your choice) and whenever the browser closes.
- Your settings (on/off switches) are stored locally in Chrome.
- The text of your messages is **never stored**.

## What it sends
- **Nothing.** OTP Sync has no server, no analytics, no ads and no tracking. It makes no network requests.

## Permissions explained
| Permission | Why |
|---|---|
| `messages.google.com` | Read new SMS in the Google Messages for Web tab |
| `clipboardWrite`, `offscreen` | Copy the code to your clipboard |
| `notifications` | Show the code in a notification |
| `scripting`, `activeTab` | Type the code into the page when you ask |
| `storage`, `alarms` | Remember settings and delete codes after a few minutes |
| All websites (optional, off by default) | Only for automatic filling without a click |

## Contact
Open an issue on the GitHub repository.
