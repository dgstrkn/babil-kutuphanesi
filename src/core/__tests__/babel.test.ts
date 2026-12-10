import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALPHABET,
  ALPHABET_SIZE,
  PAGE_LENGTH,
  TITLE_LENGTH,
  getPage,
  findPageAddress,
  searchPage,
  getVolumeTitle,
  searchTitle,
  normalizeTurkishText,
  getRandomAddress,
} from '../babel';

describe('Turkish Library of Babel Bijective Algorithm', () => {
  it('has exact 32-character Turkish alphabet', () => {
    assert.equal(ALPHABET.length, 32);
    assert.equal(ALPHABET_SIZE, 32);
    assert.equal(new Set(ALPHABET.split('')).size, 32);
    for (const ch of 'çğıiöşü ,.') {
      assert.ok(ALPHABET.includes(ch), `Missing character: ${ch}`);
    }
  });

  it('normalizes Turkish I/ı and İ/i properly', () => {
    const normalized = normalizeTurkishText('İSTANBUL, IĞDIR ve Şırnak!');
    assert.equal(normalized, 'istanbul, ığdır ve şırnak.');
  });

  it('is strictly bijective for getPage <-> findPageAddress', () => {
    const addresses = [
      { hex: '0', wall: 1, shelf: 1, volume: 1, page: 1 },
      { hex: '0', wall: 1, shelf: 1, volume: 1, page: 2 },
      { hex: 'babil42', wall: 3, shelf: 4, volume: 17, page: 205 },
      getRandomAddress(24),
    ];

    for (const addr of addresses) {
      const page = getPage(addr);
      assert.equal(page.length, PAGE_LENGTH);
      const recovered = findPageAddress(page);
      assert.deepEqual(recovered, addr);
    }
  });

  it('produces completely different pages for adjacent addresses', () => {
    const p1 = getPage({ hex: '0', wall: 1, shelf: 1, volume: 1, page: 1 });
    const p2 = getPage({ hex: '0', wall: 1, shelf: 1, volume: 1, page: 2 });
    assert.notEqual(p1, p2);
  });

  it('finds exact and random-padded Turkish queries at their true address', () => {
    const query = 'evren dedikleri bu kütüphane sonsuz sayıda altıgen galeriden oluşur.';
    const exactRes = searchPage(query, 'exact');
    assert.equal(getPage(exactRes.address), exactRes.pageText);
    assert.ok(exactRes.pageText.startsWith(query));

    const paddedRes = searchPage('türkçe babil kütüphanesi', 'padded_random');
    const fetched = getPage(paddedRes.address);
    assert.equal(fetched, paddedRes.pageText);
    assert.equal(
      fetched.slice(paddedRes.matchStart, paddedRes.matchStart + paddedRes.matchLength),
      'türkçe babil kütüphanesi'
    );
  });

  it('is strictly bijective for getVolumeTitle <-> searchTitle', () => {
    const titleQuery = 'babil kütüphanesi';
    const volAddr = searchTitle(titleQuery);
    const fetchedTitle = getVolumeTitle(volAddr);
    assert.equal(fetchedTitle.length, TITLE_LENGTH);
    assert.equal(fetchedTitle, titleQuery.padEnd(TITLE_LENGTH, ' '));
  });
});
