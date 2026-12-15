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
  assert.deepEqual(codes(parse('+40 722 055 123, 2 buc, 10551, XXDR207AB, A-869520, P1559-1')), []);
  assert.deepEqual(parse('ZZ999 ZZ999').missing, ['ZZ999']);
  assert.deepEqual(codes(resolve(['055','UNKNOWN','055'])), ['055']);
});
