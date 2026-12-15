import { ensureLeadSourceCookies } from '../trafficSource/attribution';

const choice = 'party_analytics_v1';
const counter = 115063234;
let started = false;

export function getChoice() {
  if (typeof document === 'undefined') return null;
  const value = document.cookie.split('; ').find(item => item.startsWith(choice + '='))?.split('=')[1];
  return value === 'yes' || value === 'no' ? value : null;
}

export function startAnalytics() {
  if (started || getChoice() !== 'yes') return;
  started = true;
  ensureLeadSourceCookies();
  // Never send preview traffic to the business counter.
  if (!['party-every-day.ru', 'www.party-every-day.ru'].includes(location.hostname)) return;
  const queue: unknown[][] = [];
  const ym = Object.assign((...args: unknown[]) => queue.push(args), { a: queue, l: Date.now() });
  window.ym = ym;
  ym(counter, 'init', {
    webvisor: false, clickmap: false, trackLinks: true, accurateTrackBounce: true,
    url: location.origin + location.pathname,
    referrer: document.referrer.split(/[?#]/)[0],
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counter;
  document.head.appendChild(tag);
}

function clearTrackingCookies() {
  for (const pair of document.cookie.split('; ')) {
    const name = pair.split('=')[0];
    if (!/^(party_lead_|_ym_|party_cookie_consent$)/.test(name)) continue;
    for (const suffix of ['', '; Domain=party-every-day.ru']) {
      document.cookie = name + '=; Path=/; Max-Age=0' + suffix;
    }
  }
}

export function saveChoice(value: 'yes' | 'no') {
  const previous = getChoice();
  if (previous !== 'yes' || value === 'no') clearTrackingCookies();
  document.cookie = choice + '=' + value + '; Path=/; Max-Age=31536000; SameSite=Lax' +
    (location.protocol === 'https:' ? '; Secure' : '');
  if (getChoice() !== value) return false;
  if (value === 'yes') startAnalytics();
  else if (started) location.reload();
  return true;
}
