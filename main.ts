// The World in One Day — 26 November 2026
//
// Purpose:
//   Copy the checked-in poster.png to the output directory, byte-for-byte,
//   as entry.png. The poster is a fixed, deterministic artifact, so this
//   program's job is a faithful, verified copy — nothing is regenerated,
//   re-encoded, or fetched.
//
// Guarantees:
//   - Node 22, standard library only, no network access.
//   - The source is validated before copying (PNG signature + size guard).
//   - The written file is verified after copying (byte length + SHA-256).
//   - Any validation or verification failure exits non-zero with a clear
//     message on stderr, so a bad output is never silently accepted.

import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// Every PNG file starts with this fixed 8-byte signature.
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// Upper bound for the poster artifact. The checked-in poster is ~155 KiB;
// anything over 1 MiB is not the artifact this program was written for.
const MAX_SOURCE_BYTES = 1024 * 1024; // 1 MiB

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fail(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function sha256Hex(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

// ---------------------------------------------------------------------------
// Resolve paths
// ---------------------------------------------------------------------------

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "poster.png");
const outputDir = process.env.OUTPUT_DIR || "/output";
const destination = join(outputDir, "entry.png");

// ---------------------------------------------------------------------------
// Validate the source before copying
// ---------------------------------------------------------------------------

const original = readFileSync(source);

// Size guard: reject an unexpectedly large source outright.
if (original.length > MAX_SOURCE_BYTES) {
  fail(
    `poster.png is ${original.length} bytes, exceeding the ` +
      `${MAX_SOURCE_BYTES}-byte (1 MiB) limit; refusing to copy`,
  );
}

// PNG signature check: the first 8 bytes must match the PNG magic number.
if (
  original.length < PNG_SIGNATURE.length ||
  !original.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)
) {
  fail("poster.png does not start with a valid PNG signature");
}

// ---------------------------------------------------------------------------
// Copy byte-for-byte
// ---------------------------------------------------------------------------

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

// ---------------------------------------------------------------------------
// Verify the copy: same byte length AND same SHA-256 digest
// ---------------------------------------------------------------------------

const copied = readFileSync(destination);

if (copied.length !== original.length) {
  fail(
    `copied file length mismatch: source is ${original.length} bytes, ` +
      `written file is ${copied.length} bytes`,
  );
}

const sourceHash = sha256Hex(original);
const copiedHash = sha256Hex(copied);
if (copiedHash !== sourceHash) {
  fail(
    `copied file hash mismatch: source sha256 ${sourceHash}, ` +
      `written file sha256 ${copiedHash}`,
  );
}

console.log(
  `Wrote ${destination} (${copied.length} bytes, sha256 ${copiedHash})`,
);
