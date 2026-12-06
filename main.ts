import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Fastest word-length histogram in Node 22.
// A word is a maximal run of ASCII letters (bytes 65-90, 97-122).
// Every other byte separates words: digits, punctuation, underscore,
// spaces, tabs, CR, LF, NUL and every byte 128-255. The input is read
// as raw bytes (never decoded as ascii, which would clear high bits).
// The program reads the single .in file in the input directory
// (MAKEFUN_INPUT_DIR, default /input) and writes the histogram to the
// output directory (MAKEFUN_OUTPUT_DIR, default /output) under the
// same id with a .out extension. A word at the very end of the file,
// with no byte after it, still counts. An input with no words still
// produces an (empty) output file.
//
// Speed: one indexed loop over the whole Buffer, read in a single
// readFileSync. Letter test in one arithmetic check: (b | 32) folds
// A-Z onto a-z, so ((b | 32) - 97) >>> 0 < 26 is true exactly for
// ASCII letters — bytes 128-255 stay far above 26 after the unsigned
// shift, and '`' (96) wraps to a huge unsigned value, not a letter.
// No allocation per word, no regex, no per-line work; the counts
// array grows only to the longest word seen.

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const names = readdirSync(inputDir);
let inName = "";
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith(".in")) {
    inName = names[i];
    break;
  }
}
const id = inName.slice(0, -3);
const buf = readFileSync(join(inputDir, inName));

const counts = [];
let maxLen = 0;
let run = 0;
const n = buf.length;
for (let i = 0; i < n; i++) {
  if (((buf[i] | 32) - 97) >>> 0 < 26) {
    run++;
  } else if (run > 0) {
    if (run > maxLen) maxLen = run;
    counts[run] = (counts[run] || 0) + 1;
    run = 0;
  }
}
if (run > 0) {
  if (run > maxLen) maxLen = run;
  counts[run] = (counts[run] || 0) + 1;
}

let out = "";
for (let len = 1; len <= maxLen; len++) {
  const c = counts[len];
  if (c) out += len + " " + c + "\n";
}
writeFileSync(join(outputDir, id + ".out"), out);
