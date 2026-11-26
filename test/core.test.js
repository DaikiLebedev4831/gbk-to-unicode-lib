import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GBKDecoder, decode, isGBKLeadByte, isGBKTrailByte } from '../src/index.js';

test('decode ASCII', () => {
  const bytes = Uint8Array.from([0x48, 0x65, 0x6C, 0x6C, 0x6F]); // "Hello"
  assert.equal(decode(bytes), 'Hello');
});

test('decode common GBK characters', () => {
  // 你好世界 in GBK: C4 E3 BA C3 CA C0 BD E7
  const bytes = Uint8Array.from([0xC4, 0xE3, 0xBA, 0xC3, 0xCA, 0xC0, 0xBD, 0xE7]);
  assert.equal(decode(bytes), '你好世界');
});

test('decode mixed ASCII and GBK', () => {
  // "Hello 你好" in GBK: 48 65 6C 6C 6F 20 C4 E3 BA C3
  const bytes = Uint8Array.from([0x48, 0x65, 0x6C, 0x6C, 0x6F, 0x20, 0xC4, 0xE3, 0xBA, 0xC3]);
  assert.equal(decode(bytes), 'Hello 你好');
});

test('invalid lead byte', () => {
  // 0x80 is not a valid lead byte and not ASCII, should become U+FFFD
  const bytes = Uint8Array.from([0x80]);
  assert.equal(decode(bytes), '\uFFFD');
});

test('invalid trail byte', () => {
  // Lead byte C4 followed by invalid trail 0x20 (space)
  const bytes = Uint8Array.from([0xC4, 0x20]);
  // Should emit U+FFFD for the invalid pair, then process 0x20 as ASCII space
  assert.equal(decode(bytes), '\uFFFD ');
});

test('truncated sequence', () => {
  // Lead byte C4 at end of input
  const bytes = Uint8Array.from([0xC4]);
  assert.equal(decode(bytes), '\uFFFD');
});

test('unmapped GBK sequence', () => {
  // A valid lead/trail pair that is not in our small map
  // Use 0x81 0x40 which is a valid GBK sequence but not in our map
  const bytes = Uint8Array.from([0x81, 0x40]);
  assert.equal(decode(bytes), '\uFFFD');
});

test('isGBKLeadByte', () => {
  assert.equal(isGBKLeadByte(0x80), false);
  assert.equal(isGBKLeadByte(0x81), true);
  assert.equal(isGBKLeadByte(0xFE), true);
  assert.equal(isGBKLeadByte(0xFF), false);
});

test('isGBKTrailByte', () => {
  assert.equal(isGBKTrailByte(0x3F), false);
  assert.equal(isGBKTrailByte(0x40), true);
  assert.equal(isGBKTrailByte(0x7E), true);
  assert.equal(isGBKTrailByte(0x7F), false);
  assert.equal(isGBKTrailByte(0x80), true);
  assert.equal(isGBKTrailByte(0xFE), true);
  assert.equal(isGBKTrailByte(0xFF), false);
});

test('GBKDecoder class', () => {
  const decoder = new GBKDecoder();
  const bytes = Uint8Array.from([0xC4, 0xE3]);
  assert.equal(decoder.decode(bytes), '你');
});

test('empty input', () => {
  assert.equal(decode(new Uint8Array(0)), '');
  assert.equal(decode([]), '');
  assert.equal(decode(null), '');
});

test('array input', () => {
  const bytes = [0xC4, 0xE3];
  assert.equal(decode(bytes), '你');
});
