// LASTDECK entry program (Node 22, standard library only): your deck
// is your life — every hit burns cards off your deck, every heal
// shuffles them back. 288 card forms (72 designs x 4 grades), 24
// rivals who play face-up with NEXT / THEN intent, 40 tables, 60
// charms, 36 house rules. The game is this directory's game/ folder:
// plain static DOM files a desktop browser loads offline, no library,
// no network request.
//
// This program hands it in: it copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json, the
// summary the judge reads, with the vendored make.fun library. The
// first screenshot by name is the cover: table 27, deck-life 11, her
// lane-2 beast burns 11 unblocked — your whole deck — and your
// MYTHIC ace costs 5 while you hold 3 energy: transfuse it back to
// blood, block cheap, or hold and ripen.
//
// Serve locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const ENTRY_NAME = 'LASTDECK: your deck is your life';
const DEPTH_NUMBERS = { cardForms: 288, rivals: 24, tables: 40, charms: 60, houseRules: 36 };
void ENTRY_NAME;
void DEPTH_NUMBERS;

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: Math.min(4, DOSSIER_MAX_IMAGES), max_bytes: Math.min(262144, DOSSIER_MAX_BYTES) },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
