// Generează versiunea în engleză (en/) din fișierele românești și din i18n/en.json.
// Nu edita fișierele din en/: se rescriu. Textele se schimbă în i18n/en.json.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';

export const slug = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const read = file => readFileSync(file, 'utf8');
// Texte pe care echipa trebuie să le primească în română, în PDF și în fișa comenzii.
const ORDER_IN_ROMANIAN = new Set(['Talie universală (TU)', 'Culoare', 'Mărime', 'Cant.', 'Telefon', ' bucăți']);

export function buildEnglish(catalog) {
  const dict = JSON.parse(read('i18n/en.json')), missing = new Set();
  const lookup = (table, text) => { if (!text || table[text]) return table[text] || text; missing.add(text); return text; };
  const color = name => name.split(' / ').map(part => {
    if (dict.colors[part]) return dict.colors[part];
    const base = part.replace(/ floral$/, '');
    return base !== part && dict.colors[base] ? dict.colors[base] + ' floral' : lookup(dict.colors, part);
  }).join(' / ');

  const roColors = {};
  const products = catalog.products.map(({sourceHashes, ...p}) => {
    const colors = p.colors.map(c => { const en = color(c); roColors[en] ??= c; return en; });
    const media = Object.fromEntries(Object.entries(p.media || {}).map(([k, m]) => [k, m.frameLabel ? {...m, frameLabel: lookup(dict.texts, m.frameLabel)} : m]));
    return {...p, name: lookup(dict.names, p.name), roName: p.name, colors, media, category: lookup(dict.categories, p.category),
      ...(p.description && {description: lookup(dict.texts, p.description)})};
  });
  const english = JSON.parse(JSON.stringify({...catalog, products, roColors}).replaceAll('"assets/', '"/assets/'));

  // În cod se înlocuiesc numai texte întregi, între apostrofuri.
  const ui = {...dict.ui, ...dict.categories};
  const script = (file, keep = new Set()) => {
    let code = read(file);
    for (const [ro, en] of Object.entries(ui)) if (!keep.has(ro)) code = code.replaceAll("'" + ro + "'", "'" + en.replace(/'/g, "\\'") + "'");
    return code;
  };
  const markup = html => html
    .replace(/>([^<>]+)</g, (all, text) => { const key = text.trim(); return ui[key] ? '>' + text.replace(key, () => ui[key]) + '<' : all; })
    .replace(/(aria-label|title|placeholder|content)="([^"]+)"/g, (all, name, text) => ui[text] ? `${name}="${ui[text].replace(/"/g, '&quot;')}"` : all);

  const switcher = '<nav class="language-switch" aria-label="Language"><a href="../" lang="ro" hreflang="ro" aria-label="RO – Română">RO</a><span lang="en" aria-current="true">EN</span></nav>';
  let index = read('index.html').replace(/<!--limba-->[\s\S]*?<!--\/limba-->/, '<!--limba-->' + switcher + '<!--/limba-->');
  index = markup(index).replace('<html lang="ro">', '<html lang="en">').replace('content="ro_RO"', 'content="en_GB"')
    .replace(/(rel="canonical" href|property="og:url" content)="([^"]+)"/g, '$1="$2en/"')
    .replace(/(src|href)="(assets\/|style\.css)/g, '$1="../$2')
    .replace(/href="categorie\/([a-z-]+)\/"/g, (all, name) => {
      const category = Object.keys(dict.categories).find(c => slug(c) === name);
      return category ? `href="category/${slug(dict.categories[category])}/"` : all;
    });

  const files = {
    'index.html': index,
    'app.js': script('app.js'),
    'order-pdf.js': script('order-pdf.js', ORDER_IN_ROMANIAN),
    'holiday-2027.js': markup(script('holiday-2027.js')),
    'banner.js': markup(script('banner.js')),
    'catalog.json': JSON.stringify(english),
  };
  mkdirSync('en', {recursive: true});
  for (const [name, content] of Object.entries(files)) writeFileSync('en/' + name, content);
  // Texte noi din cod sau din pagină care nu sunt încă în dicționar.
  const visible = index.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--limba-->[\s\S]*?<!--\/limba-->/, '');
  for (const [, text] of visible.matchAll(/>([^<>]*[ăâîșțĂÂÎȘȚ][^<>]*)</g)) if (!/^Dragonul Roșu/.test(text)) missing.add(text.trim());
  for (const line of files['app.js'].split('\n')) if (!/^\s*\/\/|:'#|:'conic/.test(line))
    for (const [, text] of line.matchAll(/'([^'\\]*[ăâîșțĂÂÎȘȚ][^'\\]*)'/g)) if (!/^Gri.alb/.test(text)) missing.add(text);
  for (const [, text] of (files['banner.js'] + files['holiday-2027.js']).matchAll(/>([^<>=]*[ăâîșțĂÂÎȘȚ][^<>=]*)</g)) if (!/store · Dragonul Roșu$/.test(text.trim())) missing.add(text.trim());
  return {catalog: english, dict, missing: [...missing].filter(text => !/^; (mărime|cantitate)/.test(text))};
}
