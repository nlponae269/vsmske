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

test('вход через Google уходит в браузер на страницу сайта ?desklogin=<state>', () => {
  const g = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=x&redirect_uri=' + encodeURIComponent(SITE) + '&state=abc&nonce=n';
  assert.strictEqual(googleExternal(g), SITE + '?desklogin=abc');
  assert.strictEqual(googleExternal(g.replace('state=abc', 'state=vsdesk.abc')), SITE + '?desklogin=abc');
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
