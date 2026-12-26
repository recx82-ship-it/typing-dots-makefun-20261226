import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The brief wants the exact thought during the dots-then-nothing moment,
// plus one believable personal detail. Scoring rewards a timed pause, a
// small physical ritual, and a sting in the tail, all inside 140 chars.
const LIMIT = 140;

interface Candidate { line: string; tension: number; detail: number }

const candidates: Candidate[] = [
  { line: "Three dots for 47 seconds, then nothing; I flipped my phone over eleven times and let my tea go cold for a message that never arrived.", tension: 5, detail: 5 },
  { line: "The dots typed, stopped, and I rehearsed six replies to a message that may only ever say 'k'.", tension: 4, detail: 3 },
  { line: "She typed for a full minute, then silence; I have checked my phone so often my thumbprint feels worn smooth.", tension: 4, detail: 4 },
  { line: "Three dots, then nothing, and suddenly I am reading our old chats like evidence in a trial I am losing.", tension: 5, detail: 3 },
  { line: "The dots vanished and I put my phone face-down like a grown-up, for exactly nine seconds.", tension: 4, detail: 4 },
];

function score(c: Candidate): number {
  if (c.line.length > LIMIT || !/^[\x20-\x7e]+$/.test(c.line)) return -1000;
  const text = c.line.toLowerCase();
  let s = c.tension * 10 + c.detail * 10;
  if (/\d+\s*(seconds|times)/.test(text)) s += 6;  // counted time = lived time
  if (text.includes("dots")) s += 5;
  if (text.includes("nothing") || text.includes("silence") || text.includes("vanished")) s += 4;
  if (c.line.length >= 110) s += 4;                // uses the allowance, no filler
  return s;
}

// Stable sort keeps pool order on ties, so the pick is deterministic.
const winner = [...candidates].sort((a, b) => score(b) - score(a))[0].line;
if (winner.length > LIMIT) throw new Error("winner breaks the gate");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== winner) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars: ${readBack}`);
