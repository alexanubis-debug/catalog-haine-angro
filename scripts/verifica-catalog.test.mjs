import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {verify, CATEGORIES} from './verifica-catalog.mjs';

const {products} = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url)));
const product = extra => ({code: 'A-1', name: 'Rochie', colors: ['Negru'], category: 'Rochii', addedAt: '2026-01-01T00:00:00Z',
  image: 'a.webp', images: ['a.webp'], sizes: ['TU'], media: {'a.webp': {small: 's.webp', card: 'c.webp', detail: 'a.webp'}}, ...extra});
const errors = (list, hasPhoto = () => true) => verify(list, hasPhoto).errors.join('\n');

test('un produs complet trece', () => assert.equal(errors([product()]), ''));
test('greșelile obișnuite sunt găsite', () => {
  assert.match(errors([product(), product()]), /cod dublat\./);
  assert.match(errors([product(), product({code: 'a1'})]), /seamănă cu A-1/);
  assert.match(errors([product()], file => file !== 'c.webp'), /fișier foto lipsă: c\.webp/);
  assert.match(errors([product({image: undefined})]), /fotografia principală/);
  assert.match(errors([product({media: {}})]), /variantele optimizate/);
  assert.match(errors([product({code: ''})]), /Produsul nr\. 1: lipsește codul/);
  assert.match(errors([product({code: 'A/1'})]), /doar litere/);
  assert.match(errors([product({name: ' '})]), /lipsește numele/);
  assert.match(errors([product({colors: []})]), /lipsesc culorile/);
  assert.match(errors([product({category: 'Rochi'})]), /categorie necunoscută/);
  assert.match(errors([product({addedAt: 'ieri'})]), /data adăugării/);
  assert.match(errors([]), /niciun produs/);
});
test('categoriile sunt aceleași ca în app.js', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.deepEqual(app.match(/const CATEGORIES=\[([^\]]+)\]/)[1].match(/[^',]+/g), CATEGORIES);
});
test('codurile actuale sunt unice', () => assert.doesNotMatch(errors(products), /cod dublat/));
