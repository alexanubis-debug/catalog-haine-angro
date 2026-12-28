import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMatcher} from '../coduri.mjs';

const {products} = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url)));
const {parse, resolve} = createMatcher(products);
const codes = result => result.products.map(p => p.code);

test('all catalog codes survive extraction and sharing in message order', () => {
  const all = products.map(p => p.code);
  const result = parse(all.join('\n').toLowerCase());
  assert.deepEqual(codes(result), all);
  assert.deepEqual(codes(resolve(codes(result).join(',').split(','))), all);
});

test('WhatsApp text, repeated links, internal codes and suffixes', () => {
  const result = parse('[15.12.2026, 12:00] Ana: a–86952, A86952, AJ FOTO 001, 055, QF6353-1\nhttps://example.org/?produs=A-86952');
  assert.deepEqual(codes(result), ['A-86952','AJ-FOTO-001','055','QF6353-1']);
  assert.equal(result.duplicates, 2);
  assert.deepEqual(result.missing, []);
});

test('ignore unrelated digits, substrings and unknown products', () => {
  assert.deepEqual(codes(parse('+40 722 055 123, 2 buc, 10551, XXDR207AB, A-869520, A-86913-1')), []);
  assert.deepEqual(parse('ZZ999 ZZ999').missing, ['ZZ999']);
  assert.deepEqual(codes(resolve(['055','UNKNOWN','055'])), ['055']);
});

test('combine quantities only for the same product, size and color', () => {
  const {rows, missing} = parse('A86952 negru TU 3 buc\nDR207AB gri 2 buc\nA-86952 negru TU 4 buc\nA-86913 crem 5 buc\nXYZ999 2 buc');
  assert.deepEqual(rows.map(row=>row.qty),[7,2,5]);
  assert.deepEqual(missing,['XYZ999']);
  const order = parse('A86952 negru S/M 1 buc, A86952 negru L/XL 2 buc, A86952 verde L/XL 3 buc');
  assert.equal(order.products.length,1);
  assert.deepEqual(order.rows.map(row=>[row.color,row.size,row.qty]),[['Negru','S/M',1],['Negru','L/XL',2],['Verde','L/XL',3]]);
});

test('missing and ambiguous quantities require review', () => {
  assert.equal(parse('DR207AB').rows[0].qty,null);
  assert.equal(parse('DR207AB negru 2 gri 3').rows[0].uncertain,true);
});

test('catalog WhatsApp links do not add a quantity', () => {
  const {rows} = parse('A-86952\nhttps://example.org/?produs=A-86952\nVarianta 1: culoare negru; mărime TU; cantitate dorită 2\nVarianta 2: culoare verde; mărime TU; cantitate dorită 3');
  assert.deepEqual(rows.map(row=>row.qty),[2,3]);
});

test('linkurile /p/COD/ se citesc la fel ca ?produs=COD', () => {
  const base = 'https://www.ajparisfashion.ro/';
  for (const p of products) {
    const order = url => `- ${p.code}\n${url}\n  Varianta 1: culoare ${p.colors[0]}; mărime de confirmat; cantitate dorită 2`;
    for (const text of [order, url => url]) {
      const before = parse(text(base + '?produs=' + p.code)), after = parse(text(base + 'p/' + p.code + '/'));
      assert.deepEqual(after, before);
      assert.deepEqual(after.products, [p]);
    }
  }
});

test('index.html preîncarcă aceeași versiune de catalog pe care o cere app.js', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const version = text => text.match(/catalog\.json\?v=\d+/)?.[0];
  assert.ok(version(read('app.js')));
  assert.equal(version(read('index.html')), version(read('app.js')));
});

test('fiecare categorie are pagină, iar subsolul trimite numai la pagini existente', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const links = [...read('index.html').matchAll(/href="(categorie\/[a-z-]+\/)"/g)].map(m => m[1]);
  assert.equal(links.length, new Set(products.map(p => p.category)).size);
  const listed = links.map(link => (read(link + 'index.html').match(/<li>/g) || []).length);
  assert.equal(listed.reduce((a, b) => a + b, 0), products.length);
});

test('versiunea în engleză păstrează codurile și trimite echipei culorile în română', () => {
  const english = JSON.parse(readFileSync(new URL('../en/catalog.json', import.meta.url), 'utf8'));
  assert.deepEqual(english.products.map(p => p.code), products.map(p => p.code));
  english.products.forEach((p, i) => {
    assert.equal(p.roName, products[i].name);
    assert.deepEqual(p.colors.map(c => english.roColors[c]), products[i].colors);
  });
});
