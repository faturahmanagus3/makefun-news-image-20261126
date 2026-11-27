// The World in One Day — 26 November 2026
// Copies the checked-in poster.png to the output directory, byte-for-byte.
// Node standard library only. No network access.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "poster.png");
const outputDir = process.env.OUTPUT_DIR || "/output";
const destination = join(outputDir, "entry.png");

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

const original = readFileSync(source);
const copied = readFileSync(destination);
if (original.length !== copied.length || !original.equals(copied)) {
  console.error("ERROR: copied file does not match poster.png");
  process.exit(1);
}

console.log(`Wrote ${destination} (${copied.length} bytes)`);
