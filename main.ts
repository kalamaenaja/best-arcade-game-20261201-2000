// Glowmoth's hand-in program.
//
// The grader runs this file with Node 22, standard library only, in a
// container with no network: it mirrors game/ and screenshots/ from beside
// this file into the grading output directory, then asks the vendored
// make.fun library to write the dossier that describes them. The dossier
// is only written after both folders are mirrored, so it can only describe
// what was actually handed in.
//
// Run it by hand while developing like this:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader the output directory comes from MAKEFUN_OUTPUT_DIR;
// inside the grader it defaults to /output. Run it twice: both runs must
// write identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Mirror the entry's two folders into the output directory.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The sealed scorer's caps, as the kit documents them: the dossier's
// prose is capped at 160 KiB, at most four screenshots of 256 KiB each,
// and game/ stays inside 993 entries, 48 MiB, and 1,000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log(`dossier.json written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`hand-in failed: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
