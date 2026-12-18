// OTP Sync – runs only on messages.google.com (Google Messages for Web).
// Watches for NEW messages, finds the OTP, and sends only the code + app name
// to the extension. Message text never leaves this page.
(() => {
  const START = Date.now();
  const WARMUP_MS = 5000;           // ignore everything shown while the page loads
  const seen = new Set();           // codes already on screen (old messages)
  const MAX_TEXT = 1200;

  function textsFrom(mutations) {
    const out = new Set();
    for (const m of mutations) {
      if (m.type === 'characterData') {
        const el = m.target.parentElement;
        if (el) out.add(el.innerText || el.textContent || '');
      }
      for (const n of m.addedNodes) {
        if (n.nodeType === Node.TEXT_NODE && n.parentElement) out.add(n.parentElement.innerText || '');
        else if (n.nodeType === Node.ELEMENT_NODE) out.add(n.innerText || n.textContent || '');
      }
    }
    return [...out].filter((t) => t && t.length <= MAX_TEXT);
  }

  function handle(mutations) {
    const found = [];
    for (const t of textsFrom(mutations)) {
      const r = OtpSync.extractOtp(t);
      if (r && !found.some((f) => f.code === r.code)) found.push(r);
    }
    if (!found.length) return;
    const fresh = found.filter((r) => !seen.has(r.code));
    found.forEach((r) => seen.add(r.code));
    // While loading, or when a whole old conversation is opened at once
    // (many codes in one batch), just remember the codes – don't report them.
    if (Date.now() - START < WARMUP_MS || found.length > 2) return;
    for (const r of fresh) {
      try { chrome.runtime.sendMessage({ type: 'otp', code: r.code, display: r.display, source: r.source }); } catch (e) {}
    }
  }

  new MutationObserver(handle).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  // Tell the extension this tab is connected.
  const ping = () => { try { chrome.runtime.sendMessage({ type: 'messagesAlive' }); } catch (e) {} };
  ping();
  setInterval(ping, 60000);
})();
