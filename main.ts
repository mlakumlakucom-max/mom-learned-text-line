import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One original line: caps-lock confusion plus a family-group overshare.
const ENTRY =
  "HOW DO I TURN OFF THE BIG LETTERS also dinner is at 6 bring your sister not your ex love mom";

const MIN_TOTAL = 1;
const MAX_TOTAL = 120; // characters in entry.txt, including the trailing newline

function validateEntry(text: string): number {
  if (text.length === 0 || text.trim().length === 0) {
    throw new Error("entry must not be empty");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  // Exactly one line: no CR/LF anywhere inside the text itself.
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  // No links in any common form: scheme, www., or a bare domain.
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|me|fun)\b)/i.test(text)) {
    throw new Error("entry must not contain a link");
  }
  const totalCharacters = [...text].length + 1; // +1 for the final newline
  if (totalCharacters < MIN_TOTAL || totalCharacters > MAX_TOTAL) {
    throw new Error(
      `entry.txt must be ${MIN_TOTAL}-${MAX_TOTAL} characters including newline, got ${totalCharacters}`,
    );
  }
  return totalCharacters;
}

function main(): void {
  validateEntry(ENTRY);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim()
    ? process.env.MAKEFUN_OUTPUT_DIR
    : join(process.cwd(), "out");
  mkdirSync(outDir, { recursive: true });

  const outPath = join(outDir, "entry.txt");
  const payload = `${ENTRY}\n`;
  writeFileSync(outPath, payload, "utf8");

  const written = readFileSync(outPath, "utf8");
  if (written !== payload) {
    throw new Error("read-back mismatch: entry.txt does not match the validated line");
  }
  // Re-validate what actually landed on disk, minus its trailing newline.
  validateEntry(written.replace(/\n$/, ""));
  process.stdout.write(written);
}

main();
