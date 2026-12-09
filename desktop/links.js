/* Куда ведут ссылки в окне VСмске (отдельно от main.js, чтобы проверять без Electron: node --test). */
// весь сайт VСмске (туда же приходит ответ Google) открываем в окне
const ROOT = 'https://nlponae269.github.io/vsmske/';
const SITE = ROOT;

/** Сайт VСмске — открываем в окне; всё остальное — в обычном браузере */
const isSite = url => url.startsWith(ROOT) || url === ROOT.slice(0, -1);

/**
 * Вход через Google: в окне программы Google не пускает, а переход «на Google и обратно на сайт» не разрешён в Google Cloud
 * (redirect_uri_mismatch). Поэтому вместо страницы Google открываем в обычном браузере страницу сайта ?desklogin=<state>:
 * там кнопка входа через обычное окно Google, и сайт отдаёт ответ программе ссылкой vsmske://auth#… (app.js, deskLoginGo).
 */
function googleExternal(url) {
  let u;
  try { u = new URL(url); } catch (e) { return null; }
  if (u.hostname !== 'accounts.google.com') return null;
  const st = u.searchParams.get('state') || '';
  return ROOT + '?desklogin=' + encodeURIComponent(st.replace(/^vsdesk\./, ''));
}

/** vsmske://auth#id_token=…&state=… → адрес сайта с тем же ответом Google (его разбирает обычный код входа) */
function authReturn(link) {
  if (typeof link !== 'string' || !link.startsWith('vsmske://')) return null;
  const i = link.indexOf('#');
  if (i < 0) return SITE;
  const p = new URLSearchParams(link.slice(i + 1));
  if (!p.get('id_token')) return SITE;
  return SITE + '#' + p.toString();
}

module.exports = { SITE, isSite, googleExternal, authReturn };
