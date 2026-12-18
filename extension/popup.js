const $ = (id) => document.getElementById(id);

function ago(t) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  return m + ' min ago';
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

(async () => {
  const { latest } = await chrome.storage.session.get('latest');
  if (latest) {
    $('otp').hidden = false;
    $('code').textContent = latest.display;
    $('source').textContent = latest.source ? 'From ' + latest.source : 'OTP';
    $('age').textContent = 'Received ' + ago(latest.at);
  } else $('waiting').hidden = false;

  const tabs = await chrome.tabs.query({ url: 'https://messages.google.com/*' });
  if (tabs.length) {
    $('conn').classList.add('on');
    $('connText').textContent = 'Google Messages is open ✓';
  } else {
    $('conn').classList.add('off');
    $('connText').textContent = 'Google Messages is not open';
    $('openMessages').hidden = false;
  }
})();

$('copy').onclick = async () => {
  await chrome.runtime.sendMessage({ type: 'copyLatest' });
  $('msg').textContent = 'Copied ✓';
};
$('fill').onclick = async () => {
  const tab = await activeTab();
  const r = await chrome.runtime.sendMessage({ type: 'fillLatest', tabId: tab && tab.id });
  if (r.ok) window.close();
  else {
    await chrome.runtime.sendMessage({ type: 'copyLatest' });
    $('msg').textContent = 'No OTP box found here – copied instead. Press Ctrl+V.';
  }
};
$('openMessages').onclick = () => chrome.tabs.create({ url: 'https://messages.google.com/web/conversations', pinned: true });
$('settings').onclick = () => chrome.runtime.openOptionsPage();
