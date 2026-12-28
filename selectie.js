import {createMatcher} from './coduri.mjs?v=109';

const $ = id => document.getElementById(id);
const input = $('message');

function productTitle(product) {
  return product.name + (product.limitedStock ? ' · Stoc limitat · ' + product.colors.join(', ') : '');
}

function card(product) {
  const tile = document.createElement('article');
  tile.className = 'product-tile';
  const link = document.createElement('a');
  link.className = 'product';
  link.href = './?produs=' + encodeURIComponent(product.code);
  link.target = '_blank';
  link.rel = 'noopener';
  link.innerHTML = `<img class="photo" loading="lazy" alt="">
    <span class="card-info"><span class="code"></span><span class="name"></span>
    <span class="card-bottom">Vezi produsul <span class="arrow" aria-hidden="true">→</span></span></span>`;
  link.querySelector('.code').textContent = product.code;
  link.querySelector('.name').textContent = productTitle(product);
  const image = link.querySelector('img');
  const media = product.media?.[product.image];
  const original = product.image.split('#')[0];
  image.alt = product.name + (product.aiImages?.includes(product.image) ? ' · Vizualizare AI' : '');
  if (media?.frame) {
    image.style.objectPosition = media.frame + ' center';
    image.style.aspectRatio = media.width + ' / ' + media.height;
  }
  if (media?.cardFit === 'contain') image.style.objectFit = 'contain';
  image.onerror = () => {
    if (image.getAttribute('src') !== original) image.src = original;
    else {
      const fallback = document.createElement('span');
      fallback.className = 'missing';
      fallback.textContent = 'Fotografie indisponibilă';
      image.replaceWith(fallback);
    }
  };
  image.src = media?.card || original;
  tile.append(link);
  return tile;
}

function packingCard(product, rows) {
  const tile = card(product);
  const info = document.createElement('div');
  info.className = 'variants';
  const heading = document.createElement('h3');
  heading.textContent = product.code + ' · ' + productTitle(product);
  info.append(heading);
  for (const row of rows) {
    const line = $('variant').content.firstElementChild.cloneNode(true);
    const color = line.querySelector('.shade'), size = line.querySelector('.size');
    const qty = line.querySelector('.qty'), check = line.querySelector('[type=checkbox]');
    color.value = row.color;
    size.value = row.size;
    qty.value = row.qty ?? '';
    function validate() {
      const known = (list, value) => list?.some(item => item.localeCompare(value.trim(),'ro',{sensitivity:'base'})===0);
      const issues = [];
      if (row.uncertain) issues.push('Verifică variantele din mesaj');
      if (!color.value.trim() || !known(product.colors,color.value)) issues.push('Verifică nuanța');
      if (size.value && product.sizes?.length && !known(product.sizes,size.value)) issues.push('Verifică mărimea');
      check.disabled = !qty.value || !qty.validity.valid;
      if (check.disabled) issues.push('Completează cantitatea');
      line.querySelector('.review').textContent = issues.join(' · ');
    }
    for (const field of [color,size,qty]) field.oninput = () => {
      check.checked = false;
      validate();
      updateProgress();
    };
    check.onchange = updateProgress;
    validate();
    info.append(line);
  }
  tile.append(info);
  return tile;
}

function updateProgress() {
  const lines = [...$('results').querySelectorAll('.variant')];
  $('tracking').hidden = !lines.length;
  let pieces = 0, packed = 0, unknown = 0;
  for (const line of lines) {
    const check = line.querySelector('[type=checkbox]');
    if (check.disabled) unknown++;
    else pieces += Number(line.querySelector('.qty').value);
    if (check.checked) packed++;
  }
  $('pieces').textContent = pieces + (pieces===1?' bucată':' bucăți') + (unknown?' · Cantități lipsă: '+unknown:'');
  $('packed').textContent = packed+' / '+lines.length+' pregătite';
  $('progress').max = lines.length || 1;
  $('progress').value = packed;
}

function render({products, missing, duplicates, rows}) {
  const count = products.length;
  $('results').replaceChildren(...products.map(p => input ? packingCard(p,rows.filter(r=>r.product===p)) : card(p)));
  $('status').textContent = count ? count + (count === 1 ? ' produs' : ' produse') :
    input ? (input.value.trim() ? 'Niciun cod recunoscut.' : 'Produsele vor apărea aici.') :
      'Selecția este goală sau linkul este incomplet.';
  if (duplicates) $('status').textContent += ' · Coduri repetate: ' + duplicates;
  $('missing').textContent = missing.length ? 'Coduri negăsite: ' + missing.join(', ') : '';
  if (!input) return;

  updateProgress();
  $('sample').hidden = Boolean(input.value);
  $('clear').disabled = !input.value;
  const url = new URL('selectie.html', location.href);
  url.hash = products.map(p => p.code).join(',');
  $('share').hidden = !count;
  $('url').value = count ? url.href : '';
  $('preview').href = $('url').value;
  $('feedback').textContent = '';
}

async function start() {
  const response = await fetch('catalog.json?v=97', {cache:'no-cache'});
  if (!response.ok) throw Error();
  const matcher = createMatcher((await response.json()).products);
  if (!input) {
    const show = () => render(matcher.resolve(location.hash.slice(1).split(',').filter(Boolean)));
    window.addEventListener('hashchange', show);
    show();
    return;
  }
  input.disabled = false;
  input.oninput = () => render(matcher.parse(input.value));
  $('sample').onclick = () => {
    input.value = 'A86952 negru TU 3 buc.\nDR207AB gri 2 buc.\nA-86952 negru TU 4 buc.\nA-86913 crem TU 5 buc.';
    input.oninput();
  };
  $('clear').onclick = () => {
    input.value = '';
    input.oninput();
    input.focus();
  };
  $('copy').onclick = async () => {
    const url = $('url').value;
    try {
      await navigator.clipboard.writeText(url);
      if (url === $('url').value) $('feedback').textContent = 'Link copiat.';
    } catch {
      $('url').select();
      $('feedback').textContent = 'Copiază manual linkul selectat.';
    }
  };
  input.oninput();
}

start().catch(() => {
  $('status').textContent = 'Catalogul nu s-a putut încărca. Reîncarcă pagina.';
});
