<div align="center">

<img src="docs/banner.png" alt="OTP Sync – OTPs from your phone, typed on your laptop" width="100%">

# OTP Sync

**OTPs from your phone, typed on your laptop.**
A privacy-first Chrome extension that detects one-time codes from your Android phone's SMS and fills them in for you.

[![CI](https://github.com/muaflah786/otp-sync/actions/workflows/ci.yml/badge.svg)](https://github.com/muaflah786/otp-sync/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/muaflah786/otp-sync?color=00897b)](https://github.com/muaflah786/otp-sync/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-00897b.svg)](LICENSE)
![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)
![No network](https://img.shields.io/badge/network%20calls-0-success)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[**Download**](https://github.com/muaflah786/otp-sync/releases/latest) · [How it works](#-how-it-works) · [Privacy](#-privacy--security) · [Roadmap](#-roadmap) · [Contribute](CONTRIBUTING.md)

</div>

---

## The problem

You're logging in on your laptop. The site sends an OTP. Your phone is in your bag, in another room, or charging.
You get up, unlock it, read six digits, try to remember them, and type them before they expire.

**Billions of people do this every day.** OTP Sync removes that step.

## ✨ Features

|   |   |
|---|---|
| ⚡ **Instant** | The code is on your laptop seconds after the SMS reaches your phone |
| ⌨️ **Auto-fill** | Types the code into the OTP field, including "one box per digit" layouts and iframes |
| 📋 **Auto-copy** | The code goes to your clipboard, so `Ctrl+V` just works |
| 🔔 **Smart notifications** | Shows the code, the sender (Google, Amazon, SBI, Instagram, 80+ more) and **Fill** / **Copy** buttons |
| 🎹 **Keyboard shortcut** | `Alt+Shift+O` fills the latest code on any page |
| 🧠 **Accurate detection** | Ignores amounts, balances, card digits, phone numbers, dates and order IDs |
| ⏳ **Self-destructing** | Codes are forgotten after 2, 5 or 10 minutes |
| 🔒 **100% local** | No server, no account, no analytics. CI blocks any network call. |

<div align="center">
<img src="docs/popup.png" width="300" alt="OTP Sync popup">
</div>

## 🛠 How it works

```mermaid
flowchart LR
    A[📱 Android phone<br/>receives SMS] -->|Google's official sync| B[Google Messages for Web<br/>tab in Chrome]
    B -->|content script reads<br/>only NEW messages| C{Code finder<br/>otp.js}
    C -->|code + sender only| D[Background worker]
    D --> E[⌨️ Fill OTP field]
    D --> F[📋 Clipboard]
    D --> G[🔔 Notification]
```

OTP Sync builds on **[Google Messages for Web](https://messages.google.com/web)**, Google's official way to see your phone's SMS on a computer.
That means **nothing to install on the phone**, and it works with any Android phone that uses Google Messages (the default on most Android phones).

<details>
<summary><b>Under the hood</b></summary>

- **`messages.js`**: a `MutationObserver` watches the Messages tab. It ignores everything on screen during page load and any batch that looks like an old conversation being opened, so only *new* messages are processed.
- **`otp.js`**: scores every number in the message by its distance to OTP keywords, length, phrasing ("is your…", "code:") and context (currency, account and order markers are rejected). Also handles `G-123456`, `123-456` and alphanumeric codes. The same file runs in the browser and in the Node test suite.
- **`fill.js`**: finds the most OTP-like field (`autocomplete="one-time-code"`, names like `otp`/`code`/`pin`, `maxlength`, focus) or a row of single-character boxes, then sets values through the native setter so React, Angular and Vue forms see the change.
- **`background.js`**: a Manifest V3 service worker. It handles clipboard writes through an offscreen document, notifications, the shortcut and auto-expiry with `chrome.alarms`. Codes live only in `chrome.storage.session` (memory).

</details>

## 🚀 Install

1. Download **[the latest release](https://github.com/muaflah786/otp-sync/releases/latest)** (`otp-sync-vX.Y.Z.zip`) and unzip it.
2. Open `chrome://extensions` (also works in Edge, Brave, Opera and Vivaldi).
3. Turn on **Developer mode** (top right) → **Load unpacked** → choose the unzipped folder.

> Chrome Web Store listing is coming soon.

## 📲 Set up (1 minute, one time)

1. After install, Settings opens. Click **Open Google Messages for Web**.
2. On your phone: **Google Messages → profile picture → Device pairing → QR code scanner**, then scan.
3. Turn on **Remember this computer** and keep the pinned tab open.

Done. Your next OTP shows up on your laptop.
For fully hands-free codes, turn on **"Fill it into the page I'm on automatically"** in Settings.

<details>
<summary><b>📸 Settings page</b></summary>
<br>
<img src="docs/settings.png" width="560" alt="OTP Sync settings">
</details>

## 🔒 Privacy & security

OTPs guard bank accounts, so OTP Sync is designed to be boring and auditable:

- **Zero network access.** There's no server. The [CI pipeline](.github/workflows/ci.yml) fails if `fetch`, `XMLHttpRequest`, `WebSocket` or similar ever appears in the extension.
- **Reads only `messages.google.com`**, and only keeps the code and the sender name, never the message text.
- **Accepts codes only from the Messages tab.** The sender URL is checked in the background worker.
- **Memory-only storage.** Codes are erased after a few minutes and when the browser closes.
- **Never submits forms.** You always see the code before it's used.
- **Least privilege.** Access to all websites is optional, off by default, and can be revoked with one click.

Read the full [Privacy Policy](PRIVACY.md) and [Security Policy](SECURITY.md).

> ⚠️ Use OTP Sync only on **your own computer**.

## 🧪 Development

```bash
git clone https://github.com/muaflah786/otp-sync.git
cd otp-sync
npm test            # code-finder test suite (no dependencies, Node 18+)
npm run validate    # manifest checks
npm run package     # builds dist/otp-sync-vX.Y.Z.zip
```

Load the `extension/` folder with **Load unpacked** to try your changes.

```
otp-sync/
├── extension/          # the Chrome extension (Manifest V3)
│   ├── otp.js          # code finder, shared with tests
│   ├── messages.js     # watches Google Messages for Web
│   ├── fill.js         # fills OTP fields
│   ├── background.js   # service worker
│   └── popup.* / options.*
├── tests/              # node:test suite of real-world SMS formats
├── scripts/            # validate + package
└── .github/            # CI, releases, issue & PR templates
```

Every push runs tests, syntax checks, manifest validation, the no-network check and a packaging build.
Pushing a `v*` tag publishes a GitHub Release with the packaged extension.

## 🗺 Roadmap

- [x] **v1.0**: Android via Google Messages for Web: detect, copy, fill, notify
- [ ] Chrome Web Store release
- [ ] Code finder for more languages: Hindi, Malayalam, Tamil, Arabic, Spanish…
- [ ] **iPhone** support through an iOS Shortcuts automation and an end-to-end encrypted relay
- [ ] Android companion app (no Messages tab needed)
- [ ] Firefox and Safari versions

Have an idea? [Open a feature request](https://github.com/muaflah786/otp-sync/issues/new/choose).

## 🤝 Contributing

The most valuable contribution is **real OTP message formats** from banks and apps worldwide.
Found a message OTP Sync misses? [Report it](https://github.com/muaflah786/otp-sync/issues/new/choose) (change the digits first). Or add it to the tests and open a PR; see [CONTRIBUTING.md](CONTRIBUTING.md).

## ❓ FAQ

<details><summary><b>Does it work with iPhone?</b></summary>
Not yet. iOS doesn't let other apps read SMS. iPhone support via Shortcuts is on the roadmap.
</details>
<details><summary><b>Does it work with Samsung Messages or Windows Phone Link?</b></summary>
Not yet. Your phone needs Google Messages as its SMS app (free on the Play Store).
</details>
<details><summary><b>Why "access to all websites" for auto-fill?</b></summary>
To type the code into whatever site you're on. It's optional. Without it, use the popup, the notification button, <code>Alt+Shift+O</code> or <code>Ctrl+V</code>.
</details>
<details><summary><b>Is this safe for banking OTPs?</b></summary>
The code never leaves your computer, is never sent anywhere, and is deleted within minutes. It's no different from reading it in Google Messages yourself. Only use it on your own computer.
</details>

## 📄 License

[MIT](LICENSE) © 2026 [muaflah786](https://github.com/muaflah786)

<div align="center">
<sub>If OTP Sync saved you a trip to your phone, consider giving it a ⭐</sub>
</div>
