chrome.runtime.onMessage.addListener((msg, _s, reply) => {
  if (msg.target !== 'offscreen' || msg.type !== 'copy') return;
  const t = document.getElementById('t');
  t.value = msg.text;
  t.select();
  document.execCommand('copy');
  t.value = '';
  reply({ ok: true });
});
