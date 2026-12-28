// Bannerul de după sărbători: 9 ianuarie – 28 februarie 2027, ora României.
// Pentru alt text sau altă perioadă se schimbă numai valorile de mai jos (și traducerea din i18n/en.json).
(() => {
  const start = Date.parse('2027-01-09T00:00:00+02:00');
  const end = Date.parse('2027-03-01T00:00:00+02:00');
  const key = 'aj-banner-ianuarie-2027';
  if (Date.now() < start || Date.now() >= end) return;
  try { if (localStorage.getItem(key)) return; } catch {}
  const banner = document.createElement('aside');
  banner.className = 'season-banner';
  banner.setAttribute('aria-labelledby', 'seasonTitle');
  banner.innerHTML = `
    <svg class="season-tower" viewBox="0 0 120 200" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M60 4v14M57 18h6l1 22h-8zM56 40C54 84 46 134 18 196M64 40C66 84 74 134 102 196M59 52C58 92 53 126 46 150M61 52C62 92 67 126 74 150"/>
      <path d="M50 88h20M49 93h22M36 144h48M34 150h52M38 196C42 168 78 168 82 196M12 196h30M78 196h30"/>
      <path d="M56 58l9 12M64 58l-9 12M54 72l12 14M66 72l-12 14M51 95l8 16M69 95l-8 16M48 113l8 14M72 113l-8 14M43 128l9 15M77 128l-9 15M33 152l10 16M87 152l-10 16M43 152L27 180M77 152l16 28"/>
    </svg>
    <div>
      <p class="season-eyebrow">2027</p>
      <h2 id="seasonTitle">Un an nou, cu stil</h2>
      <p>Modele alese pentru magazinul tău. Vânzare exclusiv angro, cu comandă simplă pe WhatsApp.</p>
      <button type="button" class="season-action">Vezi modelele</button>
    </div>
    <button type="button" class="season-close" aria-label="Închide mesajul">✕</button>`;
  banner.querySelector('.season-close').onclick = () => {
    try { localStorage.setItem(key, '1'); } catch {}
    banner.remove();
  };
  // Duce la noutăți când există; altfel, la lista de modele.
  banner.querySelector('.season-action').onclick = () => {
    if (typeof catalog === 'undefined' || !catalog) return;
    if (catalog.products.some(product => isNewProduct(product))) openCollection(NEW_CATEGORY);
    document.querySelector('main').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'});
  };
  document.querySelector('.site-header').after(banner);
})();
