// Sărbători 2026–2027: programul magazinului, sus, și o urare mică, arătată o singură dată.
(() => {
  // Orele sunt cele din București (iarna, UTC+2).
  const end = Date.parse('2027-01-09T00:00:00+02:00');
  const hoursEnd = Date.parse('2027-01-05T00:00:00+02:00');
  const seenKey = 'aj-urare-2027';
  if (Date.now() >= end) return;
  document.documentElement.classList.add('aj-winter');
  setTimeout(() => document.documentElement.classList.remove('aj-winter'), Math.min(end - Date.now(), 2147483647));

  // Zilele cu magazinul deschis; în celelalte este închis.
  const open = {'12-28': [7, 14], '12-29': [7, 14], '12-30': [7, 14], '01-04': [7, 14]};
  const HOUR = 3600000;
  const dayKey = time => new Date(time + 2 * HOUR).toISOString().slice(5, 10);
  function shopStatus(now) {
    const today = open[dayKey(now)], hour = new Date(now + 2 * HOUR).getUTCHours();
    if (today && hour >= today[0] && hour < today[1]) return {isOpen: true, label: 'Deschis acum', next: 'Până la 14:00'};
    let next = '';
    if (today && hour < today[0]) next = 'Deschidem azi la 07:00';
    else if (open[dayKey(now + 24 * HOUR)]) next = 'Deschidem mâine la 07:00';
    else if (now < Date.parse('2027-01-04T00:00:00+02:00')) next = 'Deschidem pe 4 ianuarie la 07:00';
    return {isOpen: false, label: 'Închis acum', next};
  }

  if (Date.now() < hoursEnd) {
    const hours = document.createElement('details');
    hours.className = 'holiday-hours';
    hours.innerHTML = `
      <summary>
        <span class="hours-now"><i aria-hidden="true"></i><strong></strong> <span class="hours-next"></span></span>
        <span class="hours-more"><span>Program de sărbători</span><span class="hours-closed"> · Închis 31 dec. – 3 ian.</span></span>
      </summary>
      <div>
        <p>Magazin AJ Paris · Dragonul Roșu</p>
        <dl>
          <dt>28–30 decembrie</dt><dd>07:00–14:00</dd>
          <dt>31 dec. – 3 ian.</dt><dd class="closed">Închis</dd>
          <dt>4 ianuarie</dt><dd>07:00–14:00</dd>
        </dl>
      </div>`;
    const menuHours = hours.cloneNode(true);
    const update = () => {
      const now = Date.now();
      if (now >= hoursEnd) { clearInterval(timer); hours.remove(); menuHours.remove(); return; }
      const status = shopStatus(now);
      for (const box of [hours, menuHours]) {
        box.classList.toggle('is-open', status.isOpen);
        box.querySelector('strong').textContent = status.label;
        box.querySelector('.hours-next').textContent = status.next;
        box.querySelector('.hours-closed').hidden = now >= Date.parse('2026-12-31T00:00:00+02:00');
      }
    };
    const timer = setInterval(update, 60000);
    update();
    window.addEventListener('pageshow', update);
    document.querySelector('.site-header').after(hours);
    document.addEventListener('DOMContentLoaded', () => document.querySelector('#menuDialog #categories').before(menuHours), {once: true});
  }

  // Cine vine printr-un link de produs, selecție sau categorie vede direct ce a primit.
  if (/[?&](produs|selectie|categorie)=/.test(location.search)) return;
  try { if (localStorage.getItem(seenKey)) return; } catch { return; }
  window.addEventListener('load', () => setTimeout(() => {
    if (document.querySelector('dialog[open]')) return;
    try { localStorage.setItem(seenKey, '1'); } catch {}
    const card = document.createElement('aside');
    card.className = 'holiday-card';
    card.setAttribute('aria-label', 'Urare de sărbători');
    card.innerHTML = `
      <svg viewBox="0 0 60 100" fill="none" aria-hidden="true">
        <path d="M18 0v38M43 0v14" stroke="#e5bc7b"/>
        <g fill="#d9a95f" stroke="#ffe3ae"><circle cx="18" cy="52" r="13"/><circle cx="43" cy="24" r="9"/></g>
        <g stroke="#fff1ce" opacity=".75"><ellipse cx="18" cy="52" rx="5" ry="13"/><ellipse cx="43" cy="24" rx="3.5" ry="9"/></g>
      </svg>
      <div>
        <h2>Sărbători fericite!</h2>
        <p>Vă mulțumim pentru încredere și vă dorim un 2027 cu sănătate, bucurii și succes!</p>
        <p class="holiday-sign">Cu drag, echipa AJ PARIS ♡</p>
      </div>
      <button type="button" aria-label="Închide urarea">✕</button>`;
    const close = () => card.remove();
    card.querySelector('button').onclick = close;
    document.body.append(card);
    // Dispare singură după 15 secunde, dacă nu este folosită chiar atunci.
    const leave = () => card.matches(':hover,:focus-within') ? setTimeout(leave, 3000) : close();
    setTimeout(leave, 15000);
  }, 1200));
})();
