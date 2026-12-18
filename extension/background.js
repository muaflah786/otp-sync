// OTP Sync – background service worker. Nothing here talks to the internet.
importScripts('fill.js');

const DEFAULTS = { autoCopy: true, notify: true, autoFill: false, expireMinutes: 5 };
const settings = () => chrome.storage.local.get(DEFAULTS);
const ALL_SITES = { origins: ['http://*/*', 'https://*/*'] };

// ---- clipboard (service workers need an offscreen page for this) ----
async function copy(text) {
  const has = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
  if (!has.length) {
    await chrome.offscreen.createDocument({ url: 'offscreen.html', reasons: ['CLIPBOARD'], justification: 'Copy the OTP to the clipboard' });
  }
  await chrome.runtime.sendMessage({ type: 'copy', text, target: 'offscreen' });
}

// ---- fill the code into a tab ----
async function fillTab(tabId, code) {
  try {
    const res = await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, func: otpSyncFill, args: [code] });
    return res.map((r) => r.result).find((r) => r && r.ok) || { ok: false };
  } catch (e) {
    return { ok: false, error: String(e.message || e) };
  }
}

async function activeWebTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !tab.url || !/^https?:/.test(tab.url) || tab.url.startsWith('https://messages.google.com')) return null;
  return tab;
}

async function latest() {
  const { latest } = await chrome.storage.session.get('latest');
  return latest || null;
}

// ---- a new OTP arrived ----
async function onOtp(otp) {
  const s = await settings();
  const now = Date.now();
  await chrome.storage.session.set({ latest: { ...otp, at: now } });
  chrome.action.setBadgeText({ text: 'OTP' });
  chrome.action.setBadgeBackgroundColor({ color: '#00897b' });
  chrome.alarms.create('expire', { when: now + s.expireMinutes * 60000 });

  const done = [];
  if (s.autoCopy) { try { await copy(otp.code); done.push('copied'); } catch (e) {} }
  if (s.autoFill && (await chrome.permissions.contains(ALL_SITES))) {
    const tab = await activeWebTab();
    if (tab) {
      const r = await fillTab(tab.id, otp.code);
      if (r.ok) done.push('filled on ' + r.host);
    }
  }
  if (s.notify) {
    chrome.notifications.create('otp', {
      type: 'basic', iconUrl: 'icons/128.png', priority: 2,
      title: `${otp.display}  ·  ${otp.source || 'OTP'}`,
      message: done.length ? 'Code ' + done.join(' and ') + '.' : 'Click the OTP Sync icon to copy or fill it.',
      buttons: [{ title: 'Fill into page' }, { title: 'Copy' }]
    });
  }
}

async function fillLatestInto(tab) {
  const l = await latest();
  if (!l) return { ok: false, reason: 'none' };
  if (!tab) return { ok: false, reason: 'tab' };
  return fillTab(tab.id, l.code);
}

chrome.notifications.onButtonClicked.addListener(async (_id, btn) => {
  const l = await latest();
  if (!l) return;
  if (btn === 1) return copy(l.code);
  const tab = await activeWebTab();
  const r = tab ? await fillTab(tab.id, l.code) : { ok: false };
  if (!r.ok) {
    await copy(l.code);
    chrome.notifications.create('otp-help', {
      type: 'basic', iconUrl: 'icons/128.png', title: 'Copied instead',
      message: 'Could not fill it automatically. Press Ctrl+V in the OTP box, or Alt+Shift+O on the page.'
    });
  }
});

chrome.commands.onCommand.addListener(async (cmd, tab) => {
  if (cmd !== 'fill-otp') return;
  const r = await fillLatestInto(tab);
  if (!r.ok && r.reason === 'none') {
    chrome.notifications.create('otp-help', { type: 'basic', iconUrl: 'icons/128.png', title: 'No OTP yet', message: 'Waiting for an OTP to arrive in Google Messages.' });
  }
});

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name !== 'expire') return;
  await chrome.storage.session.remove('latest');
  chrome.action.setBadgeText({ text: '' });
  chrome.notifications.clear('otp');
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.target === 'offscreen') return;
  (async () => {
    if (msg.type === 'otp' && sender.url && sender.url.startsWith('https://messages.google.com/')) {
      await onOtp({ code: String(msg.code), display: String(msg.display || msg.code), source: msg.source || null });
      reply({ ok: true });
    } else if (msg.type === 'messagesAlive') {
      await chrome.storage.session.set({ messagesSeen: Date.now() });
      reply({ ok: true });
    } else if (msg.type === 'copyLatest') {
      const l = await latest();
      if (l) await copy(l.code);
      reply({ ok: !!l });
    } else if (msg.type === 'fillLatest') {
      reply(await fillLatestInto(msg.tabId ? { id: msg.tabId } : null));
    } else reply({});
  })();
  return true;
});

chrome.runtime.onInstalled.addListener((d) => { if (d.reason === 'install') chrome.runtime.openOptionsPage(); });
