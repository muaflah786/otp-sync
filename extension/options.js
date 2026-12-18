const $ = (id) => document.getElementById(id);
const DEFAULTS = { autoCopy: true, notify: true, autoFill: false, expireMinutes: 5 };
const ALL_SITES = { origins: ['http://*/*', 'https://*/*'] };

function saved(text = 'Saved ✓') { $('saved').textContent = text; setTimeout(() => ($('saved').textContent = ''), 2000); }

(async () => {
  const s = await chrome.storage.local.get(DEFAULTS);
  if (s.autoFill && !(await chrome.permissions.contains(ALL_SITES))) s.autoFill = false;
  ['autoCopy', 'notify', 'autoFill'].forEach((k) => ($(k).checked = s[k]));
  $('expireMinutes').value = String(s.expireMinutes);
  const tabs = await chrome.tabs.query({ url: 'https://messages.google.com/*' });
  $('connected').innerHTML = tabs.length ? '<span class="ok">✓ Google Messages is open. You\'re ready!</span>' : '';
})();

for (const k of ['autoCopy', 'notify']) $(k).onchange = () => chrome.storage.local.set({ [k]: $(k).checked }).then(() => saved());
$('expireMinutes').onchange = () => chrome.storage.local.set({ expireMinutes: Number($('expireMinutes').value) }).then(() => saved());
$('autoFill').onchange = async () => {
  if ($('autoFill').checked) {
    const ok = await chrome.permissions.request(ALL_SITES);
    if (!ok) { $('autoFill').checked = false; return saved('Permission not given, so auto-fill stays off.'); }
  } else {
    await chrome.permissions.remove(ALL_SITES);
  }
  await chrome.storage.local.set({ autoFill: $('autoFill').checked });
  saved();
};

$('open').onclick = () => chrome.tabs.create({ url: 'https://messages.google.com/web/conversations', pinned: true });

$('sample').oninput = () => {
  const r = OtpSync.extractOtp($('sample').value);
  $('result').className = r ? 'ok' : 'warn';
  $('result').textContent = !$('sample').value.trim() ? '' :
    r ? `Found code: ${r.display}${r.source ? '  (from ' + r.source + ')' : ''}` : 'No OTP found in this message.';
};
