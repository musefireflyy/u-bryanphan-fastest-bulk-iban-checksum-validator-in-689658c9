// Fastest Bulk IBAN Checksum Validator (ISO 13616 mod-97), pure Node stdlib.
//
// One pass over the input bytes. Spaces are skipped and a-z upper-cased as
// they come. For each line we track the non-space length, the first four
// characters (country code + check digits) and the running value of the
// rest of the line reduced mod 97. Moving the first four characters to the
// end multiplies the rest by 10^6 (two letters = 4 digits, two check digits
// = 2 digits), and 10^6 mod 97 = 27, so the checksum test is
// (rest * 27 + firstFour) % 97 === 1 with no rearrangement and no BigInt.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
const inName = names.find((n) => n.endsWith('.in')) || names[0];
const buf = readFileSync(join(inDir, inName));

// Answers are written as raw bytes into a growable buffer: at most 11 bytes
// per line ("XX INVALID\n"), so no per-line string is ever built.
let outBuf = Buffer.allocUnsafe(Math.max(4096, buf.length >> 1));
let outPos = 0;
function emit(c0, c1, valid) {
  if (outPos + 11 > outBuf.length) {
    const bigger = Buffer.allocUnsafe(outBuf.length * 2);
    outBuf.copy(bigger);
    outBuf = bigger;
  }
  outBuf[outPos++] = c0;
  outBuf[outPos++] = c1;
  if (valid) {
    outBuf[outPos++] = 32; outBuf[outPos++] = 86; outBuf[outPos++] = 65;
    outBuf[outPos++] = 76; outBuf[outPos++] = 73; outBuf[outPos++] = 68;
  } else {
    outBuf[outPos++] = 32; outBuf[outPos++] = 73; outBuf[outPos++] = 78;
    outBuf[outPos++] = 86; outBuf[outPos++] = 65; outBuf[outPos++] = 76;
    outBuf[outPos++] = 73; outBuf[outPos++] = 68;
  }
  outBuf[outPos++] = 10;
}

let len = 0; // non-space characters on the current line
let c0 = 0; // first character (upper-cased), 0 if none yet
let c1 = 0; // second character
let c2 = 0; // third character (first check digit)
let c3 = 0; // fourth character (second check digit)
let rest = 0; // value of characters from position 4 on, mod 97 (reduced lazily)
let bad = false; // pattern violation seen on this line

for (let i = 0; i <= buf.length; i++) {
  const b = i < buf.length ? buf[i] : 10; // treat EOF as a final newline
  if (b === 10) {
    // End of line: every line gets exactly one answer. The input's last LF
    // starts no further line, so a trailing empty segment is not a line.
    if (i === buf.length && len === 0 && (i === 0 || buf[i - 1] === 10)) break;
    if (c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90) {
      let valid = false;
      if (!bad && len >= 15 && len <= 34 &&
          c2 >= 48 && c2 <= 57 && c3 >= 48 && c3 <= 57) {
        const firstFour = ((c0 - 55) * 100 + (c1 - 55)) * 100 + (c2 - 48) * 10 + (c3 - 48);
        valid = ((rest % 97) * 27 + firstFour) % 97 === 1;
      }
      emit(c0, c1, valid);
    } else {
      emit(88, 88, false); // XX INVALID
    }
    len = 0; c0 = 0; c1 = 0; c2 = 0; c3 = 0; rest = 0; bad = false;
    continue;
  }
  if (b === 32) continue; // strip spaces
  let c = b;
  if (c >= 97 && c <= 122) c -= 32; // upper-case a-z
  const pos = len++;
  if (pos === 0) { c0 = c; continue; }
  if (pos === 1) { c1 = c; continue; }
  if (pos === 2) { c2 = c; continue; }
  if (pos === 3) { c3 = c; continue; }
  // Position 4 onward must be [A-Z0-9]; fold its digit value into rest.
  if (c >= 48 && c <= 57) {
    rest = rest * 10 + (c - 48);
  } else if (c >= 65 && c <= 90) {
    rest = rest * 100 + (c - 55);
  } else {
    bad = true;
    continue;
  }
  if (rest > 1e11) rest %= 97;
}

writeFileSync(join(outDir, inName.replace(/\.in$/, '.out')), outBuf.subarray(0, outPos));
