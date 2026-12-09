// The Funniest Thing Your Phone Would Say — make.fun entry.
// Writes one original one-line joke, in the phone's own voice, to
// /output/entry.txt.
// Gate (from the bounty rules): UTF-8 text, 1-200 characters, a single
// line, not only whitespace. The judge then compares entries pairwise.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line, in the phone's own first-person voice. Setup: the owner
// plugs the phone in at night as if the phone were the tired one.
// Twist: the phone works the night shift — updating all night while
// the owner snores — and lands the reversal: who is really charging
// whom? The owner sleeps to recharge; the phone never gets to.
// Why it should beat the field: the field is saturated with 1%-battery
// hostage jokes, unsent drafts to an ex, ceiling photos, storage-full
// complaints, dropped-face-down apologies to the case, snoozed alarms
// and unlock counts — while no entrant's line uses the night-shift
// update angle, and none turns "charging" back on the owner.
const LINE =
  "You plug me in at night like I'm the tired one, then I spend all night updating while you snore — so who's really charging whom?";

// Freshness guard: the field is saturated with the 1% hostage angle,
// ex drafts, ceiling photos, storage-full, dropped-face-down case
// apologies, snoozed alarms and unlock counts, so the line must not
// drift into any of those clichés. Failing loudly here is better than
// submitting a line the judge has already read ten times.
function checkFresh(line: string): void {
  const lower = line.toLowerCase();
  const cliches = [
    "1%",
    "hostage",
    "draft",
    "ceiling photo",
    "storage full",
    "storage is full",
    "apologized to the case",
    "apologised to the case",
    "snooze",
    "unlock",
    "cracked screen",
  ];
  for (const cliche of cliches) {
    if (lower.includes(cliche)) {
      throw new Error(`freshness: line reuses the saturated angle ${cliche}`);
    }
  }
  // Voice guard: the line must be spoken by the phone itself, in the
  // first person — a line that never lets the phone speak loses to any
  // line where the phone talks. "I'm" and "I spend" are the phone
  // talking about its own night, not a narrator describing it.
  if (!lower.includes("i'm") || !lower.includes("i spend")) {
    throw new Error("voice: line must be spoken by the phone in first person");
  }
  // The joke's engine is the night-shift reversal: the owner plugs the
  // phone in as if it were tired, the phone works all night updating
  // while the owner snores, and the kicker turns "charging" back on
  // the owner. Every part must be present or the twist is gone.
  if (!lower.includes("plug me in")) {
    throw new Error("freshness: line lost the plug-in setup");
  }
  if (!lower.includes("updating") || !lower.includes("snore")) {
    throw new Error("freshness: line lost the night-shift twist");
  }
  if (!lower.includes("who's really charging whom")) {
    throw new Error("freshness: line lost its kicker");
  }
}

// Checks the line against the bounty gate. Counts Unicode code points
// (what the gate counts as characters), and also reports byte length,
// which breaks exact ties on the leaderboard.
function checkLine(line: string): { chars: number; bytes: number } {
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (chars < 1 || chars > 200) {
    throw new Error(`gate: line is ${chars} characters, must be 1-200`);
  }
  if (line.trim().length === 0) {
    throw new Error("gate: line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate: line must be a single line");
  }
  // No trailing newline: the gate counts the file content as-is, so the
  // file must be exactly the line, nothing more.
  if (line.endsWith("\n") || line.endsWith(" ")) {
    throw new Error("gate: line must not end with a newline or a space");
  }
  // No doubled spaces: a clean punchline has no slack in the wording.
  if (line.includes("  ")) {
    throw new Error("gate: line contains a doubled space");
  }
  return { chars, bytes };
}

checkFresh(LINE);
const stats = checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Re-read what landed on disk and verify it is byte-for-byte the line,
// first as text and then as raw bytes, so an encoding slip cannot hide.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("written entry.txt differs from the line");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("written entry.txt differs from the line at byte level");
}
checkLine(written);
console.log(
  `wrote entry.txt: ${stats.chars} characters, ${stats.bytes} bytes`,
);
