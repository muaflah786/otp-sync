// OTP Sync – finds the one-time code inside an SMS.
// Shared by the content script, the settings page and the unit tests (Node).
(function (root) {
  const KEYWORD = /\b(otp|one[\s-]?time|verification|verify|verif|passcode|pass code|security code|login|log-in|sign[\s-]?in|authenticat\w*|2fa|mfa|code|pin|tan|token|confirm\w*|activation|validate)\b/gi;
  const MONEY_BEFORE = /(rs\.?|inr|₹|\$|usd|eur|€|£|amount|amt|bal(ance)?|a\/c|acct|ac no\.?|xx+|no\.|number|ref\.?|txn|order|id)\s*[:#-]?\s*$/i;
  const SOURCES = ['Google Pay', 'Amazon Pay', 'Google', 'Gmail', 'YouTube', 'Microsoft', 'Outlook', 'Apple', 'Amazon', 'Flipkart',
    'Instagram', 'Facebook', 'Meta', 'WhatsApp', 'Telegram', 'Signal', 'Snapchat', 'LinkedIn', 'Twitter', 'Discord', 'TikTok',
    'PayPal', 'Paytm', 'PhonePe', 'GPay', 'BHIM', 'CRED', 'SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'Federal Bank', 'Canara',
    'Bank of Baroda', 'PNB', 'Yes Bank', 'IDFC', 'Swiggy', 'Zomato', 'Uber', 'Ola', 'Rapido', 'Netflix', 'Hotstar', 'Spotify',
    'GitHub', 'Steam', 'Binance', 'Coinbase', 'Airtel', 'Jio', 'Myntra', 'Meesho', 'Ajio', 'Nykaa', 'UIDAI', 'Aadhaar',
    'DigiLocker', 'IRCTC', 'MakeMyTrip', 'BookMyShow', 'Dream11', 'Zerodha', 'Groww', 'Upstox', 'Truecaller', 'Zoom', 'Slack',
    'Dropbox', 'Yahoo', 'Tinder', 'Bumble', 'Blinkit', 'Zepto', 'BigBasket', 'Dunzo', 'Practo', 'Unacademy', 'Byju'];

  function keywordPositions(t) {
    const pos = [];
    let m;
    KEYWORD.lastIndex = 0;
    while ((m = KEYWORD.exec(t))) pos.push(m.index, m.index + m[0].length);
    return pos;
  }

  // Returns { code, display, source } or null.
  function extractOtp(text) {
    if (!text) return null;
    const t = String(text).replace(/\s+/g, ' ').trim();
    if (t.length < 6 || t.length > 1000) return null;
    const keys = keywordPositions(t);
    if (!keys.length) return null;

    const cands = [];
    const digitRe = /(?<![\w₹$€£@./:+-])(?:([A-Z]{1,3})-)?(\d{4,8}|\d{3}[- ]\d{3})(?![\w@/:%]|[.,]\d)/g;
    let m;
    while ((m = digitRe.exec(t))) {
      const code = m[2].replace(/[- ]/g, '');
      const before = t.slice(Math.max(0, m.index - 14), m.index);
      if (MONEY_BEFORE.test(before)) continue;
      let score = Math.min(...keys.map((k) => Math.abs(k - m.index)));
      if (code.length === 6) score -= 8;
      if (/^(19|20)\d\d$/.test(code)) score += 25;          // looks like a year
      if (/(is|:|code|otp|pin)\s*$/i.test(before)) score -= 6;
      if (/^\s*(is (your|the)|to (log|sign|verify|confirm)|for )/i.test(t.slice(m.index + m[0].length))) score -= 6;
      cands.push({ code, display: (m[1] ? m[1] + '-' : '') + code, score });
    }
    if (!cands.length) {
      // Letters + digits, e.g. "Your code is 4K7P2Q"
      const alnum = /(?:code|otp|pin|token)\s*(?:is|:)?\s*([A-Z0-9]{5,8})\b/gi;
      while ((m = alnum.exec(t))) {
        const c = m[1];
        if (/\d/.test(c) && /[A-Z]/i.test(c) && c === c.toUpperCase()) cands.push({ code: c, display: c, score: 0 });
      }
    }
    if (!cands.length) return null;
    cands.sort((a, b) => a.score - b.score);
    return { code: cands[0].code, display: cands[0].display, source: guessSource(t) };
  }

  function guessSource(t) {
    const lower = t.toLowerCase();
    for (const s of SOURCES) {
      if (new RegExp('\\b' + s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(lower)) return s;
    }
    const m = t.match(/\b(?:your|for|to|on)\s+([A-Z][\w&.]{1,20})\s+(?:account|verification|login|otp|code|app|password|id)\b/);
    return m ? m[1] : null;
  }

  const api = { extractOtp, guessSource };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OtpSync = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
