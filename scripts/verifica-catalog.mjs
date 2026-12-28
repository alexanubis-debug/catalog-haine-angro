// Verifică catalog.json și fotografiile. Erorile opresc verificarea; observațiile sunt doar informative.
// Rulează din rădăcina proiectului: node scripts/verifica-catalog.mjs
import {readFileSync, existsSync, statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export const CATEGORIES = ['Compleuri','Bluze și tricouri','Pulovere și cardigane','Pantaloni și jeans','Rochii','Fuste','Veste și jachete'];

const isPhoto = file => existsSync(file) && statSync(file).size > 0;

export function verify(products, hasPhoto = isPhoto, now = Date.now()) {
  const errors = [], notes = [], codes = new Map(), covers = new Map();
  if (!Array.isArray(products) || !products.length) return {errors: ['Catalogul nu conține niciun produs.'], notes};
  products.forEach((p, i) => {
    const code = typeof p.code === 'string' ? p.code : '';
    const id = code || 'Produsul nr. ' + (i + 1);
    const error = text => errors.push(id + ': ' + text);
    if (!code) error('lipsește codul.');
    else {
      if (!/^[A-Za-z0-9-]+$/.test(code)) error('codul poate avea doar litere fără diacritice, cifre și cratimă.');
      const key = code.toUpperCase().replace(/-/g, '');
      if (codes.has(key)) error('cod dublat' + (codes.get(key) === code ? '.' : ' (seamănă cu ' + codes.get(key) + ').'));
      else codes.set(key, code);
    }
    if (!p.name?.trim()) error('lipsește numele.');
    if (!Array.isArray(p.colors) || !p.colors.length || p.colors.some(c => !c?.trim())) error('lipsesc culorile.');
    if (!CATEGORIES.includes(p.category)) error('categorie necunoscută: „' + (p.category || 'necompletată') + '”.');
    const added = Date.parse(p.addedAt);
    if (!Number.isFinite(added)) error('data adăugării lipsește sau este greșită.');
    else if (added > now + 864e5) error('data adăugării este în viitor.');
    if (!p.image) error('lipsește fotografia principală.');
    else {
      if (!p.media?.[p.image]) error('fotografia principală nu are variantele optimizate.');
      if (covers.has(p.image)) notes.push(id + ': are aceeași fotografie principală ca ' + covers.get(p.image) + '.');
      else covers.set(p.image, id);
    }
    const files = new Set([p.image, p.colorVariantsImage, ...(p.images || []), ...(p.referenceImages || []),
      ...Object.values(p.media || {}).flatMap(m => [m.small, m.card, m.detail])].filter(Boolean).map(f => f.split('#')[0]));
    for (const file of files) if (!hasPhoto(file)) error('fișier foto lipsă: ' + file);
  });
  const noSizes = products.filter(p => !p.sizes?.length).length;
  if (noSizes) notes.push(noSizes + ' din ' + products.length + ' produse nu au mărimi completate.');
  return {errors, notes};
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  let result;
  try { result = verify(JSON.parse(readFileSync('catalog.json', 'utf8')).products); }
  catch (e) { result = {errors: ['catalog.json nu poate fi citit: ' + e.message], notes: []}; }
  const {errors, notes} = result;
  console.log(errors.length ? '**Probleme de rezolvat (' + errors.length + ')**\n' + errors.map(e => '- ' + e).join('\n') : 'Catalogul este în regulă.');
  if (notes.length) console.log('\nObservații\n' + notes.map(n => '- ' + n).join('\n'));
  process.exitCode = errors.length ? 1 : 0;
}
