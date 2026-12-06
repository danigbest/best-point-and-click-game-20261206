// main.ts — the entry program for "Lentera Terakhir" (Node 22, standard
// library only). It copies game/ and screenshots/ from beside this file
// into the output directory and writes /output/dossier.json with the
// vendored make.fun library, so the scorer can read the game, its
// screenshots and a summary of its source. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Empty the output directory's contents without ever removing the
// directory itself (the grader owns /output; we only fill it).
function clearDirContents(dir: string): void {
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

mkdirSync(out, { recursive: true });
clearDirContents(out);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes;
// the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB
// of game files in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const dossierBytes = lstatSync(join(out, 'dossier.json')).size;
  console.log(`main.ts: dossier.json written (${dossierBytes.toLocaleString('en-US')} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, caps, err));
  process.exitCode = 1;
}

// ---- what main.ts prints when buildDossier refuses ----

// A short, plain-English report of every cap this entry breaks, so a
// local run (above) shows it before the entry is submitted.
function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  const lines: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');

  const countTree = (root: string): { files: number; bytes: number } => {
    let files = 0;
    let bytes = 0;
    const stack = [root];
    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const entry of readdirSync(current, { withFileTypes: true })) {
        const path = join(current, entry.name);
        if (entry.isDirectory()) stack.push(path);
        else if (entry.isFile()) {
          files += 1;
          bytes += lstatSync(path).size;
        }
      }
    }
    return { files, bytes };
  };

  if (!existsSync(gameDir)) lines.push('dossier: game/ is missing');
  else {
    const tree = countTree(gameDir);
    if (tree.files > (caps.game_max_files ?? Infinity)) {
      lines.push(`dossier cap: game/ has ${fmt(tree.files)} files (max ${fmt(caps.game_max_files!)})`);
    }
    if (tree.bytes > (caps.game_max_bytes ?? Infinity)) {
      lines.push(`dossier cap: game/ is ${fmt(tree.bytes)} bytes (max ${fmt(caps.game_max_bytes!)})`);
    }
    const index = join(gameDir, 'index.html');
    if (existsSync(index) && lstatSync(index).size > 1024 * 1024) {
      lines.push(`dossier cap: game/index.html is ${fmt(lstatSync(index).size)} bytes (max 1,048,576)`);
    }
  }

  if (!existsSync(shotsDir)) lines.push('dossier: screenshots/ is missing');
  else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    const maxShots = caps.screenshots?.max ?? 4;
    const maxShotBytes = caps.screenshots?.max_bytes ?? 262144;
    if (shots.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) lines.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots})`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > maxShotBytes) lines.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
    }
  }

  const head = lines.length === 0
    ? 'main.ts: no dossier.json written'
    : `main.ts: no dossier.json written: buildDossier refuses this entry (${lines.length} ${lines.length === 1 ? 'reason' : 'reasons'}):`;
  return [head, ...lines.map((line) => `  ${line}`), `(buildDossier stopped at the first it met: ${err.message})`].join('\n');
}
