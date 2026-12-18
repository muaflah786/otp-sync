// OTP Sync – injected into a page to type the code into its OTP box.
// Must be self-contained: it is passed to chrome.scripting.executeScript.
function otpSyncFill(code) {
  const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) &&
    getComputedStyle(el).visibility !== 'hidden';
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  const set = (el, v) => {
    el.focus();
    setter.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { key: v.slice(-1), bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const inputs = [...document.querySelectorAll('input')].filter((i) => visible(i) && !i.disabled && !i.readOnly &&
    ['', 'text', 'tel', 'number', 'password'].includes((i.getAttribute('type') || '').toLowerCase()));
  if (!inputs.length) return { ok: false };

  // 1) One box per digit (e.g. 6 little boxes)
  const singles = inputs.filter((i) => i.maxLength === 1);
  if (singles.length >= 4 && singles.length >= code.length) {
    const boxes = singles.slice(0, code.length);
    boxes.forEach((b, i) => set(b, code[i]));
    boxes[boxes.length - 1].focus();
    return { ok: true, mode: 'boxes', host: location.hostname };
  }

  // 2) One box for the whole code – pick the most OTP-looking one
  const WORDS = /otp|one.?time|code|verif|pin|token|2fa|mfa|totp|passcode|security/i;
  const score = (i) => {
    let s = 0;
    if (i.autocomplete === 'one-time-code') s += 10;
    if (WORDS.test([i.name, i.id, i.placeholder, i.getAttribute('aria-label'), i.className].join(' '))) s += 5;
    if (i.maxLength >= 4 && i.maxLength <= 8) s += 2;
    if (/numeric|decimal/.test(i.inputMode)) s += 1;
    if (i === document.activeElement) s += 3;
    if (i.type === 'password') s -= 2;
    if (i.value) s -= 1;
    return s;
  };
  const best = inputs.map((i) => [score(i), i]).sort((a, b) => b[0] - a[0])[0];
  if (!best || best[0] < 3) return { ok: false };
  set(best[1], code);
  return { ok: true, mode: 'single', host: location.hostname };
}
