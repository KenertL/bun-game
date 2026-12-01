// Arva number 1–10 (käsurea mäng)
// Käivitamine: npx tsx index.ts   (või: node index.ts, Node 22.6+ ja --experimental-strip-types)
// Edetabel salvestatakse leaderboard.json faili samasse kausta.
// Parim tulemus on vähim vigade arv (0 on täiuslik).

import { createInterface } from "node:readline/promises";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const MIN = 1;
const MIN_MAX = 2; // madalaim lubatud maksimaalne number
const MAX_LIMIT = 1000; // kõrgeim lubatud maksimaalne number
const TOP_N = 10;
const __dirname = dirname(fileURLToPath(import.meta.url));
const LEADERBOARD_FILE = join(__dirname, "leaderboard.json");

// ---------- värvid ----------
const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const code = (c: string) => (s: string) => (useColor ? `\x1b[${c}m${s}\x1b[0m` : s);
const style = {
  bold: code("1"),
  dim: code("2"),
  cyan: code("36"),
  green: code("32"),
  yellow: code("33"),
  red: code("31"),
  gray: code("90"),
  white: code("97"),
};
const WIDTH = 46;
const line = (n = WIDTH) => style.gray("─".repeat(n));

function banner() {
  const title = "G U E S S   T H E   N U M B E R";
  const subtitle = "fewer misses = better score";
  const pad = (s: string) => s + " ".repeat(Math.max(0, WIDTH - 4 - s.length));
  console.log();
  console.log(style.cyan("┌" + "─".repeat(WIDTH - 2) + "┐"));
  console.log(style.cyan("│ ") + style.bold(style.white(pad(title))) + style.cyan(" │"));
  console.log(style.cyan("│ ") + style.dim(pad(subtitle)) + style.cyan(" │"));
  console.log(style.cyan("└" + "─".repeat(WIDTH - 2) + "┘"));
  console.log();
}

// ---------- edetabel ----------
type Entry = {
  name: string;
  bestScore: number; // vähim vigu
  gamesPlayed: number;
  lastPlayed: string; // ISO kuupäev
};

function loadBoard(): Entry[] {
  try {
    if (!existsSync(LEADERBOARD_FILE)) return [];
    const data = JSON.parse(readFileSync(LEADERBOARD_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return []; // faili pole veel või see on loetamatu: alustame tühjast
  }
}

function saveBoard(board: Entry[]) {
  writeFileSync(LEADERBOARD_FILE, JSON.stringify(board, null, 2), "utf8");
}

function recordResult(board: Entry[], name: string, misses: number): Entry[] {
  const now = new Date().toISOString();
  const existing = board.find((e) => e.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    existing.gamesPlayed += 1;
    existing.lastPlayed = now;
    if (misses < existing.bestScore) existing.bestScore = misses;
  } else {
    board.push({ name, bestScore: misses, gamesPlayed: 1, lastPlayed: now });
  }
  saveBoard(board);
  return board;
}

function printBoard(board: Entry[], highlight?: string) {
  const sorted = [...board].sort(
    (a, b) => a.bestScore - b.bestScore || a.lastPlayed.localeCompare(b.lastPlayed),
  );
  const top = sorted.slice(0, TOP_N);

  console.log(style.bold("  Edetabel"));
  console.log("  " + line(WIDTH - 2));
  if (top.length === 0) {
    console.log(style.dim("  Veel pole ühtegi tulemust. Ole esimene!"));
  } else {
    console.log(style.dim("  #   Nimi                 Parim   Mänge"));
    top.forEach((e, i) => {
      const isMe = highlight && e.name.toLowerCase() === highlight.toLowerCase();
      const row =
        `${String(i + 1).padEnd(4)}${e.name.slice(0, 20).padEnd(21)}` +
        `${String(e.bestScore).padEnd(8)}${e.gamesPlayed}`;
      console.log("  " + (isMe ? style.green(style.bold(row)) : row));
    });
  }
  console.log("  " + line(WIDTH - 2));
  console.log();
}

// ---------- mäng ----------
async function askMax(rl: ReturnType<typeof createInterface>): Promise<number> {
  while (true) {
    const answer = (await rl.question(style.cyan("> ") + style.bold("Maksimaalne number: "))).trim();
    const max = Number(answer);
    if (Number.isInteger(max) && max >= MIN_MAX && max <= MAX_LIMIT) return max;
    console.log(style.yellow(`  Sisesta täisarv ${MIN_MAX} ja ${MAX_LIMIT} vahel.`));
  }
}

async function playRound(rl: ReturnType<typeof createInterface>, max: number): Promise<number> {
  const secret = Math.floor(Math.random() * (max - MIN + 1)) + MIN;
  let misses = 0;

  console.log(style.dim(`  Mõtlesin arvu ${MIN} ja ${max} vahel.`));
  console.log();

  while (true) {
    const answer = (await rl.question(style.cyan("> ") + style.bold("Sinu arvamine: "))).trim();
    const guess = Number(answer);

    if (!Number.isInteger(guess) || guess < MIN || guess > max) {
      console.log(style.yellow(`  Sisesta täisarv ${MIN} ja ${max} vahel.`));
      continue;
    }

    if (guess === secret) {
      console.log(style.green(style.bold(`  ✔ Õige! Arv oli ${secret}.`)));
      console.log(style.dim(`    Vigu: ${misses}`));
      console.log();
      return misses;
    }

    misses++;
    console.log(
      guess < secret
        ? style.red("  ↑ Liiga väike.")
        : style.red("  ↓ Liiga suur."),
    );
  }
}

async function main() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  banner();

  let name = "";
  while (!name) {
    name = (await rl.question(style.cyan("> ") + style.bold("Sinu nimi: "))).trim();
    if (!name) console.log(style.yellow("  Palun sisesta nimi."));
  }
  name = name.slice(0, 20);

  const max = await askMax(rl);

  let board = loadBoard();
  printBoard(board, name);

  while (true) {
    const misses = await playRound(rl, max);
    board = recordResult(board, name, misses);
    printBoard(board, name);

    const again = (await rl.question(style.cyan("> ") + style.bold("Mängime veel? (j/n): "))).trim().toLowerCase();
    if (again !== "j" && again !== "y") break;
    console.log();
  }

  console.log(style.dim(`  Edetabel salvestatud: ${LEADERBOARD_FILE}`));
  console.log(style.dim("  Head mängu!"));
  rl.close();
}

main().catch((err) => {
  console.error(style.red("Viga: ") + (err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
