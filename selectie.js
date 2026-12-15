import {createMatcher} from './coduri.mjs';

const $ = id => document.getElementById(id);
const input = $('message');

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
    <span class="card-bottom">Vezi produsul <span class="arrow" aria-hidden="true">↗</span></span></span>`;
  link.querySelector('.code').textContent = product.code;
  link.querySelector('.name').textContent = product.name;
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

function render({products, missing, duplicates}) {
  const count = products.length;
  $('results').replaceChildren(...products.map(card));
  $('status').textContent = count ? count + (count === 1 ? ' produs' : ' produse') :
    input ? (input.value.trim() ? 'Niciun cod recunoscut.' : 'Produsele vor apărea aici.') :
      'Selecția este goală sau linkul este incomplet.';
  if (duplicates) $('status').textContent += ' · Repetări eliminate: ' + duplicates;
  $('missing').textContent = missing.length ? 'Coduri negăsite: ' + missing.join(', ') : '';
  if (!input) return;

  const url = new URL('selectie.html', location.href);
  url.hash = products.map(p => p.code).join(',');
  $('share').hidden = !count;
  $('url').value = count ? url.href : '';
  $('preview').href = $('url').value;
  $('feedback').textContent = '';
}

async function start() {
  const response = await fetch('catalog.json', {cache:'no-cache'});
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
