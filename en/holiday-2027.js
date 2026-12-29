// Sărbători 2026–2027: sigla de iarnă și o urare mică, arătată o singură dată. Programul este în program.js.
(() => {
  // Orele sunt cele din București (iarna, UTC+2).
  const end = Date.parse('2027-01-09T00:00:00+02:00');
  const seenKey = 'aj-urare-2027';
  if (Date.now() >= end) return;
  document.documentElement.classList.add('aj-winter');
  setTimeout(() => document.documentElement.classList.remove('aj-winter'), Math.min(end - Date.now(), 2147483647));

  // Cine vine printr-un link de produs, selecție sau categorie vede direct ce a primit.
  if (/[?&](produs|selectie|categorie)=/.test(location.search)) return;
  try { if (localStorage.getItem(seenKey)) return; } catch { return; }
  window.addEventListener('load', () => setTimeout(() => {
    if (document.querySelector('dialog[open]')) return;
    try { localStorage.setItem(seenKey, '1'); } catch {}
    const card = document.createElement('aside');
    card.className = 'holiday-card';
    card.setAttribute('aria-label', 'Holiday greeting');
    card.innerHTML = `
      <svg viewBox="0 0 60 100" fill="none" aria-hidden="true">
        <path d="M18 0v38M43 0v14" stroke="#e5bc7b"/>
        <g fill="#d9a95f" stroke="#ffe3ae"><circle cx="18" cy="52" r="13"/><circle cx="43" cy="24" r="9"/></g>
        <g stroke="#fff1ce" opacity=".75"><ellipse cx="18" cy="52" rx="5" ry="13"/><ellipse cx="43" cy="24" rx="3.5" ry="9"/></g>
      </svg>
      <div>
        <h2>Happy holidays!</h2>
        <p>Thank you for your trust. We wish you a healthy, joyful and successful 2027!</p>
        <p class="holiday-sign">With love, the AJ PARIS team ♡</p>
      </div>
      <button type="button" aria-label="Close greeting">✕</button>`;
    const close = () => card.remove();
    card.querySelector('button').onclick = close;
    document.body.append(card);
    // Dispare singură după 15 secunde, dacă nu este folosită chiar atunci.
    const leave = () => card.matches(':hover,:focus-within') ? setTimeout(leave, 3000) : close();
    setTimeout(leave, 15000);
  }, 1200));
})();
