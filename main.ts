// The Best Meal You Ever Had — u-pangg7-the-best-meal-you-ever-had-a3ac0f85
// Pure Node.js standard library only. No network, no child processes.
// Writes one sentence about the best meal ever had to /output/entry.txt.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const SENTENCE =
  "In a rain-loud Guangzhou alley, my grandmother pressed a bowl of wonton noodles into my hands, and the first spoonful of pork-and-shrimp broth, hot enough to fog my glasses, hushed the whole street.";

const OUT_PATH = "/output/entry.txt";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function countSentences(text: string): number {
  // Split on sentence-ending punctuation and count the non-empty pieces.
  return text.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
}

function validate(text: string): void {
  // Reject every control character (U+0000-U+001F and U+007F). The only
  // exception is a single trailing newline, which this sentence does not
  // have — any other control character fails the entry.
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const isControl = (code >= 0x00 && code <= 0x1f) || code === 0x7f;
    const isSingleTrailingNewline = code === 0x0a && i === text.length - 1;
    if (isControl && !isSingleTrailingNewline) {
      fail(
        `sentence contains a control character U+${code.toString(16).toUpperCase().padStart(4, "0")} at position ${i}`,
      );
    }
  }
  if (text.length < 1 || text.length > 200) {
    fail(`sentence must be 1-200 characters, got ${text.length}`);
  }
  if (text.trim().length === 0) {
    fail("sentence must not be only whitespace");
  }
  const sentences = countSentences(text);
  if (sentences !== 1) {
    fail(`sentence must be exactly one sentence, got ${sentences}`);
  }
  if (!/[.!?]$/.test(text.trimEnd())) {
    fail("sentence must end with sentence-ending punctuation");
  }
}

validate(SENTENCE);

mkdirSync(dirname(OUT_PATH), { recursive: true });
writeFileSync(OUT_PATH, SENTENCE, "utf8");

const readBack = readFileSync(OUT_PATH, "utf8");
if (readBack !== SENTENCE) {
  fail("/output/entry.txt does not match the sentence byte-for-byte");
}

// Verify the written file's byte length matches the sentence's byte length.
const writtenBytes = Buffer.byteLength(readBack, "utf8");
const expectedBytes = Buffer.byteLength(SENTENCE, "utf8");
if (writtenBytes !== expectedBytes) {
  fail(`byte length mismatch: wrote ${writtenBytes} bytes, expected ${expectedBytes}`);
}

console.log(
  `success: wrote ${OUT_PATH} — ${SENTENCE.length} characters, ${expectedBytes} bytes, 1 sentence`,
);
