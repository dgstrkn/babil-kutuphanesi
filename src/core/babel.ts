import { sha256 } from './sha256';

/**
 * 32-character Turkish Babel Alphabet (2^5 = 32):
 * 29 Turkish lowercase letters + space + comma + period.
 */
export const ALPHABET = 'abcçdefgğhıijklmnoöprsştuüvyz ,.';
export const ALPHABET_SIZE = 32;

export const PAGE_LENGTH = 3200; // 40 lines x 80 chars
export const LINE_LENGTH = 80;
export const LINES_PER_PAGE = 40;
export const TITLE_LENGTH = 25;

export const WALLS = 4;
export const SHELVES = 5;
export const VOLUMES = 32;
export const PAGES = 410;

export const VOLUMES_PER_HEX = BigInt(WALLS * SHELVES * VOLUMES); // 640
export const PAGES_PER_HEX = BigInt(WALLS * SHELVES * VOLUMES * PAGES); // 262,400

const PAGE_BYTES = 2000; // 3200 * 5 bits / 8 = 2000 bytes
const HALF_BYTES = 1000; // 1000 bytes per Feistel half
const FEISTEL_ROUNDS = 6;
const PAGE_MOD = 1n << 16000n;
const TITLE_MOD = 1n << 125n;

const CHAR_TO_INDEX = new Map<string, number>();
for (let i = 0; i < ALPHABET.length; i++) {
  CHAR_TO_INDEX.set(ALPHABET[i], i);
}

export interface VolumeAddress {
  hex: string; // base-36 (0-9, a-z)
  wall: number; // 1..4
  shelf: number; // 1..5
  volume: number; // 1..32
}

export interface PageAddress extends VolumeAddress {
  page: number; // 1..410
}

export interface SearchResult {
  address: PageAddress;
  pageText: string;
  matchStart: number;
  matchLength: number;
}

/**
 * Normalizes any Turkish input string into the 32-character Babel alphabet.
 * Properly handles Turkish İ->i and I->ı via tr-TR locale.
 */
export function normalizeTurkishText(input: string): string {
  const lowered = input.normalize('NFC').toLocaleLowerCase('tr-TR');
  let out = '';
  for (let i = 0; i < lowered.length; i++) {
    const ch = lowered[i];
    if (CHAR_TO_INDEX.has(ch)) {
      out += ch;
    } else if (ch === '\n' || ch === '\r' || ch === '\t') {
      out += ' ';
    } else if (ch === ';' || ch === ':') {
      out += ',';
    } else if (ch === '!' || ch === '?') {
      out += '.';
    }
  }
  return out;
}

/**
 * Validates and normalizes a hexagon identifier (base-36 alphanumeric).
 */
export function normalizeHexName(hex: string): string {
  const cleaned = hex
    .trim()
    .toLocaleLowerCase('en-US')
    .replace(/[^0-9a-z]/g, '');
  if (!cleaned) return '0';
  return BigInt(parseBase36(cleaned)).toString(36);
}

export function parseBase36(str: string): bigint {
  let result = 0n;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    let val: number;
    if (code >= 48 && code <= 57) {
      val = code - 48;
    } else if (code >= 97 && code <= 122) {
      val = code - 87;
    } else {
      continue;
    }
    result = result * 36n + BigInt(val);
  }
  return result;
}

/**
 * Converts a 2000-byte array (16,000 bits) to a 3200-character string.
 * Processes 400 blocks of 5 bytes (40 bits) -> 8 characters (5 bits each).
 */
function bytesToPageText(bytes: Uint8Array): string {
  const chars = new Array<string>(PAGE_LENGTH);
  let bIdx = 0;
  let cIdx = 0;
  for (let block = 0; block < 400; block++) {
    const b0 = bytes[bIdx++];
    const b1 = bytes[bIdx++];
    const b2 = bytes[bIdx++];
    const b3 = bytes[bIdx++];
    const b4 = bytes[bIdx++];

    chars[cIdx++] = ALPHABET[(b0 >>> 3) & 0x1f];
    chars[cIdx++] = ALPHABET[((b0 & 0x07) << 2) | (b1 >>> 6)];
    chars[cIdx++] = ALPHABET[(b1 >>> 1) & 0x1f];
    chars[cIdx++] = ALPHABET[((b1 & 0x01) << 4) | (b2 >>> 4)];
    chars[cIdx++] = ALPHABET[((b2 & 0x0f) << 1) | (b3 >>> 7)];
    chars[cIdx++] = ALPHABET[(b3 >>> 2) & 0x1f];
    chars[cIdx++] = ALPHABET[((b3 & 0x03) << 3) | (b4 >>> 5)];
    chars[cIdx++] = ALPHABET[b4 & 0x1f];
  }
  return chars.join('');
}

/**
 * Converts a 3200-character normalized string to a 2000-byte array (16,000 bits).
 */
function pageTextToBytes(text: string): Uint8Array {
  const bytes = new Uint8Array(PAGE_BYTES);
  const padded = text.padEnd(PAGE_LENGTH, ' ').slice(0, PAGE_LENGTH);
  let bIdx = 0;
  let cIdx = 0;
  for (let block = 0; block < 400; block++) {
    const v0 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;
    const v1 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;
    const v2 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;
    const v3 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;
    const v4 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;
    const v5 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;
    const v6 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;
    const v7 = CHAR_TO_INDEX.get(padded[cIdx++]) ?? 29;

    bytes[bIdx++] = (v0 << 3) | (v1 >>> 2);
    bytes[bIdx++] = ((v1 & 0x03) << 6) | (v2 << 1) | (v3 >>> 4);
    bytes[bIdx++] = ((v3 & 0x0f) << 4) | (v4 >>> 1);
    bytes[bIdx++] = ((v4 & 0x01) << 7) | (v5 << 2) | (v6 >>> 3);
    bytes[bIdx++] = ((v6 & 0x07) << 5) | v7;
  }
  return bytes;
}

function bigIntToBytes2000(n: bigint): Uint8Array {
  const bytes = new Uint8Array(PAGE_BYTES);
  let val = ((n % PAGE_MOD) + PAGE_MOD) % PAGE_MOD;
  // Fast hex conversion avoids 2000 big-int divisions
  const hex = val.toString(16).padStart(PAGE_BYTES * 2, '0');
  for (let i = 0; i < PAGE_BYTES; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function bytes2000ToBigInt(bytes: Uint8Array): bigint {
  let hex = '0x';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return BigInt(hex);
}

/**
 * Feistel round PRF for 1000-byte half using SHA-256 in counter mode.
 */
function pageRoundPRF(round: number, half: Uint8Array): Uint8Array {
  const out = new Uint8Array(HALF_BYTES);
  const input = new Uint8Array(4 + HALF_BYTES);
  // Domain separator 'BABL' + round + counter
  input[0] = 0x42;
  input[1] = 0x41;
  input[2] = round;
  input.set(half, 4);

  const chunks = Math.ceil(HALF_BYTES / 32); // 32 chunks
  for (let ctr = 0; ctr < chunks; ctr++) {
    input[3] = ctr;
    const digest = sha256(input);
    const offset = ctr * 32;
    const copyLen = Math.min(32, HALF_BYTES - offset);
    out.set(digest.subarray(0, copyLen), offset);
  }
  return out;
}

function feistelEncryptPage(bytes: Uint8Array): Uint8Array {
  let L = bytes.slice(0, HALF_BYTES);
  let R = bytes.slice(HALF_BYTES, PAGE_BYTES);

  for (let r = 0; r < FEISTEL_ROUNDS; r++) {
    const f = pageRoundPRF(r, R);
    const nextR = new Uint8Array(HALF_BYTES);
    for (let i = 0; i < HALF_BYTES; i++) {
      nextR[i] = L[i] ^ f[i];
    }
    L = R;
    R = nextR;
  }

  const out = new Uint8Array(PAGE_BYTES);
  out.set(L, 0);
  out.set(R, HALF_BYTES);
  return out;
}

function feistelDecryptPage(bytes: Uint8Array): Uint8Array {
  let L = bytes.slice(0, HALF_BYTES);
  let R = bytes.slice(HALF_BYTES, PAGE_BYTES);

  for (let r = FEISTEL_ROUNDS - 1; r >= 0; r--) {
    const f = pageRoundPRF(r, L);
    const prevL = new Uint8Array(HALF_BYTES);
    for (let i = 0; i < HALF_BYTES; i++) {
      prevL[i] = R[i] ^ f[i];
    }
    R = L;
    L = prevL;
  }

  const out = new Uint8Array(PAGE_BYTES);
  out.set(L, 0);
  out.set(R, HALF_BYTES);
  return out;
}

function addressToLocIndex(addr: PageAddress): number {
  const w = Math.max(1, Math.min(WALLS, Math.floor(addr.wall))) - 1;
  const s = Math.max(1, Math.min(SHELVES, Math.floor(addr.shelf))) - 1;
  const v = Math.max(1, Math.min(VOLUMES, Math.floor(addr.volume))) - 1;
  const p = Math.max(1, Math.min(PAGES, Math.floor(addr.page))) - 1;
  return (((w * SHELVES + s) * VOLUMES + v) * PAGES) + p;
}

function locIndexToAddress(hex: string, locIndex: number): PageAddress {
  const p = (locIndex % PAGES) + 1;
  let rem = Math.floor(locIndex / PAGES);
  const v = (rem % VOLUMES) + 1;
  rem = Math.floor(rem / VOLUMES);
  const s = (rem % SHELVES) + 1;
  rem = Math.floor(rem / SHELVES);
  const w = (rem % WALLS) + 1;
  return { hex, wall: w, shelf: s, volume: v, page: p };
}

/**
 * Generates the exact 3,200-character page for a given address.
 */
export function getPage(addr: PageAddress): string {
  const hexIndex = parseBase36(addr.hex);
  const locIndex = BigInt(addressToLocIndex(addr));
  const N = (hexIndex * PAGES_PER_HEX + locIndex) % PAGE_MOD;
  const plainBytes = bigIntToBytes2000(N);
  const cipherBytes = feistelEncryptPage(plainBytes);
  return bytesToPageText(cipherBytes);
}

/**
 * Finds the exact address where a 3,200-character page resides.
 */
export function findPageAddress(pageText: string): PageAddress {
  const normalized = normalizeTurkishText(pageText).padEnd(PAGE_LENGTH, ' ').slice(0, PAGE_LENGTH);
  const cipherBytes = pageTextToBytes(normalized);
  const plainBytes = feistelDecryptPage(cipherBytes);
  const N = bytes2000ToBigInt(plainBytes);
  const hexIndex = N / PAGES_PER_HEX;
  const locIndex = Number(N % PAGES_PER_HEX);
  return locIndexToAddress(hexIndex.toString(36), locIndex);
}

/**
 * Searches for a Turkish query in the library.
 * - 'exact': Pads with spaces (only your text on the page)
 * - 'padded_random': Surrounds query with random Turkish characters
 */
export function searchPage(
  rawQuery: string,
  mode: 'exact' | 'padded_random' = 'padded_random'
): SearchResult {
  const normalized = normalizeTurkishText(rawQuery).slice(0, PAGE_LENGTH);
  let fullText = '';
  let matchStart = 0;

  if (mode === 'exact') {
    fullText = normalized.padEnd(PAGE_LENGTH, ' ');
    matchStart = 0;
  } else {
    const remaining = PAGE_LENGTH - normalized.length;
    matchStart = remaining > 0 ? Math.floor(Math.random() * (remaining + 1)) : 0;
    const prefix = randomChars(matchStart);
    const suffix = randomChars(remaining - matchStart);
    fullText = prefix + normalized + suffix;
  }

  const address = findPageAddress(fullText);
  return {
    address,
    pageText: fullText,
    matchStart,
    matchLength: normalized.length,
  };
}

function randomChars(count: number): string {
  let out = '';
  for (let i = 0; i < count; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET_SIZE)];
  }
  return out;
}

// ============================================================================
// 125-bit Bijective Title Cipher (25-character Turkish book titles)
// ============================================================================

const TITLE_LEFT_BITS = 63n;
const TITLE_RIGHT_BITS = 62n;
const TITLE_LEFT_MASK = (1n << TITLE_LEFT_BITS) - 1n;
const TITLE_RIGHT_MASK = (1n << TITLE_RIGHT_BITS) - 1n;

function titleRoundPRF(round: number, half: bigint): bigint {
  const buf = new Uint8Array(12);
  buf[0] = 0x54; // 'T'
  buf[1] = 0x49; // 'I'
  buf[2] = round;
  const hex = half.toString(16).padStart(16, '0');
  for (let i = 0; i < 8; i++) {
    buf[4 + i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  const digest = sha256(buf);
  let outHex = '0x';
  for (let i = 0; i < 8; i++) {
    outHex += digest[i].toString(16).padStart(2, '0');
  }
  return BigInt(outHex);
}

function feistelEncryptTitle(n: bigint): bigint {
  const val = ((n % TITLE_MOD) + TITLE_MOD) % TITLE_MOD;
  let L = (val >> TITLE_RIGHT_BITS) & TITLE_LEFT_MASK;
  let R = val & TITLE_RIGHT_MASK;

  // Unbalanced Feistel with modular addition keeps exact bit widths (63 & 62)
  for (let r = 0; r < 6; r++) {
    const f1 = titleRoundPRF(r * 2, R) & TITLE_LEFT_MASK;
    const newL = (L + f1) & TITLE_LEFT_MASK;
    const f2 = titleRoundPRF(r * 2 + 1, newL) & TITLE_RIGHT_MASK;
    const newR = (R + f2) & TITLE_RIGHT_MASK;
    L = newL;
    R = newR;
  }

  return (L << TITLE_RIGHT_BITS) | R;
}

function feistelDecryptTitle(val: bigint): bigint {
  let L = (val >> TITLE_RIGHT_BITS) & TITLE_LEFT_MASK;
  let R = val & TITLE_RIGHT_MASK;

  for (let r = 5; r >= 0; r--) {
    const f2 = titleRoundPRF(r * 2 + 1, L) & TITLE_RIGHT_MASK;
    const prevR = (R - f2 + (1n << TITLE_RIGHT_BITS)) & TITLE_RIGHT_MASK;
    const f1 = titleRoundPRF(r * 2, prevR) & TITLE_LEFT_MASK;
    const prevL = (L - f1 + (1n << TITLE_LEFT_BITS)) & TITLE_LEFT_MASK;
    L = prevL;
    R = prevR;
  }

  return (L << TITLE_RIGHT_BITS) | R;
}

function int125ToTitle(n: bigint): string {
  let val = n;
  const chars = new Array<string>(TITLE_LENGTH);
  for (let i = TITLE_LENGTH - 1; i >= 0; i--) {
    chars[i] = ALPHABET[Number(val & 0x1fn)];
    val >>= 5n;
  }
  return chars.join('');
}

function titleToInt125(title: string): bigint {
  const norm = normalizeTurkishText(title).padEnd(TITLE_LENGTH, ' ').slice(0, TITLE_LENGTH);
  let val = 0n;
  for (let i = 0; i < TITLE_LENGTH; i++) {
    const idx = CHAR_TO_INDEX.get(norm[i]) ?? 29;
    val = (val << 5n) | BigInt(idx);
  }
  return val;
}

export function getVolumeTitle(addr: VolumeAddress): string {
  const hexIndex = parseBase36(addr.hex);
  const w = Math.max(1, Math.min(WALLS, Math.floor(addr.wall))) - 1;
  const s = Math.max(1, Math.min(SHELVES, Math.floor(addr.shelf))) - 1;
  const v = Math.max(1, Math.min(VOLUMES, Math.floor(addr.volume))) - 1;
  const volIndex = BigInt((w * SHELVES + s) * VOLUMES + v);
  const N = (hexIndex * VOLUMES_PER_HEX + volIndex) % TITLE_MOD;
  const enc = feistelEncryptTitle(N);
  return int125ToTitle(enc);
}

export function searchTitle(rawTitle: string): VolumeAddress {
  const enc = titleToInt125(rawTitle);
  const N = feistelDecryptTitle(enc);
  const hexIndex = N / VOLUMES_PER_HEX;
  const volIndex = Number(N % VOLUMES_PER_HEX);

  const volume = (volIndex % VOLUMES) + 1;
  let rem = Math.floor(volIndex / VOLUMES);
  const shelf = (rem % SHELVES) + 1;
  rem = Math.floor(rem / SHELVES);
  const wall = (rem % WALLS) + 1;

  return {
    hex: hexIndex.toString(36),
    wall,
    shelf,
    volume,
  };
}

/**
 * Generates a random address in the library.
 * Uses a reasonable hex length (up to 64 base-36 chars for readable URLs, or full).
 */
export function getRandomAddress(hexLength = 32): PageAddress {
  let hex = '';
  const base36 = '0123456789abcdefghijklmnopqrstuvwxyz';
  for (let i = 0; i < hexLength; i++) {
    hex += base36[Math.floor(Math.random() * 36)];
  }
  return {
    hex: normalizeHexName(hex),
    wall: Math.floor(Math.random() * WALLS) + 1,
    shelf: Math.floor(Math.random() * SHELVES) + 1,
    volume: Math.floor(Math.random() * VOLUMES) + 1,
    page: Math.floor(Math.random() * PAGES) + 1,
  };
}
