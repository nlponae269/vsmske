const test = require('node:test');
const assert = require('node:assert');
const { SITE, isSite, googleExternal, authReturn } = require('./links');

test('сайт открывается в окне, чужие адреса — нет', () => {
  assert.ok(isSite(SITE));
  assert.ok(isSite(SITE + 'clip/abc'));
  assert.ok(isSite('https://nlponae269.github.io/vsmske'));
  assert.ok(SITE.endsWith('/vsmske/'));
  assert.ok(!isSite('https://nlponae269.github.io/other/'));
  assert.ok(!isSite('https://storage.yandexcloud.net/vsclips-video/app/Mig.apk'));
});

test('вход через Google уходит в браузер с меткой vsdesk.', () => {
  const g = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=x&redirect_uri=' + encodeURIComponent('https://nlponae269.github.io/vsmske/') + '&state=abc&nonce=n';
  const out = new URL(googleExternal(g));
  assert.strictEqual(out.searchParams.get('state'), 'vsdesk.abc');
  assert.strictEqual(out.searchParams.get('redirect_uri'), 'https://nlponae269.github.io/vsmske/');
  assert.strictEqual(new URL(googleExternal(out.toString())).searchParams.get('state'), 'vsdesk.abc');   // второй раз не дописывается
  assert.strictEqual(googleExternal('https://example.com/?state=1'), null);
  assert.strictEqual(googleExternal('не адрес'), null);
});

test('vsmske://auth возвращает ответ Google на сайт', () => {
  const back = authReturn('vsmske://auth#id_token=TOKEN&state=abc&authuser=0');
  const p = new URLSearchParams(back.split('#')[1]);
  assert.ok(back.startsWith(SITE + '#'));
  assert.strictEqual(p.get('id_token'), 'TOKEN');
  assert.strictEqual(p.get('state'), 'abc');
  assert.strictEqual(authReturn('vsmske://auth'), SITE);
  assert.strictEqual(authReturn('https://evil.example/#id_token=x'), null);
});
