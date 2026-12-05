# gbk-to-unicode-lib

A small, dependency-free GBK/GB2312 decoder for JavaScript that does not rely on the native `TextDecoder`.

## Usage

```js
import { decode } from 'gbk-to-unicode-lib';

const bytes = Uint8Array.from([0xC4, 0xE3, 0xBA, 0xC3]);
console.log(decode(bytes)); // "你好"
```

The library also exports a stateful `GBKDecoder` class and helper functions `isGBKLeadByte` and `isGBKTrailByte`.

## Why this exists

`TextDecoder` with the `'gbk'` label is not available in all JavaScript environments. This library provides a pure-JavaScript implementation that works anywhere, at the cost of embedding a mapping table. The table is intentionally limited to a small set of common characters in this version; sequences outside the table are replaced with U+FFFD. This trade-off keeps the library small and dependency-free while covering typical Chinese text.

## Edge cases

- Invalid or truncated GBK sequences are replaced with U+FFFD. When a lead byte is followed by an invalid trail byte, the lead byte becomes U+FFFD and the trail byte is reprocessed as ASCII or as a new lead byte.
- Bytes in the range 0x80-0x80 are treated as invalid and replaced with U+FFFD.
- The decoder accepts both `Uint8Array` and plain arrays of byte values.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

