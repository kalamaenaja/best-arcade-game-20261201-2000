/**
 * Glowmoth's hand-in — the packing list for this arcade entry.
 *
 * The grader hands this file two things and nothing else: a read-only copy
 * of the repository, sitting beside this file, and an empty folder to fill.
 * This file's whole job is to lay out exactly what was handed in — the
 * playable game and the screenshots taken of it — and then ask the vendored
 * make.fun library to write the manifest (dossier.json) that describes that
 * layout. The manifest is written last on purpose: it can only describe
 * files that are already in place, so what the judge reads is exactly what
 * was packed, never a promise about files still to come. If a folder is
 * missing from the repository, it is missing from the packed entry too —
 * the packer invents nothing and renames nothing.
 *
 * Nothing here reaches the network, installs anything, or depends on the
 * machine it runs on: Node 22's standard library only, one CPU, ten
 * seconds. Run it by hand while developing with:
 *
 *   MAKEFUN_OUTPUT_DIR=out node main.ts
 *
 * Outside the grader the destination comes from MAKEFUN_OUTPUT_DIR; inside
 * the grader it is /output. Run it twice and the two outputs are identical
 * byte for byte — the grader runs it twice and requires exactly that.
 */

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as makefun from './vendor/makefun-game.ts';

// Where the repository sits, and where the packed entry must land.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const packingDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy one folder's whole tree, file by file, so the packed copy holds
// exactly the bytes the repository holds — no extra files, none missing.
function packTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  for (const child of readdirSync(fromDir, { withFileTypes: true })) {
    const source = join(fromDir, child.name);
    const target = join(toDir, child.name);
    if (child.isDirectory()) {
      packTree(source, target);
    } else if (child.isFile()) {
      copyFileSync(source, target);
    }
  }
}

mkdirSync(packingDir, { recursive: true });
packTree(join(repoRoot, 'game'), join(packingDir, 'game'));
const shotsDir = join(repoRoot, 'screenshots');
if (existsSync(shotsDir)) {
  packTree(shotsDir, join(packingDir, 'screenshots'));
}

// The sealed scorer's limits, as the kit documents them: the manifest's
// prose stops at 160 KiB, at most four screenshots of 256 KiB each, and the
// game itself stays inside 993 entries, 48 MiB, and 1,000-byte paths.
const sealedCaps: makefun.DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(
    join(packingDir, 'dossier.json'),
    makefun.buildDossier(packingDir, sealedCaps),
  );
  console.log(`dossier.json written to ${packingDir}`);
} catch (fault) {
  if (fault instanceof makefun.DossierError) {
    console.error(`hand-in failed: ${fault.message}`);
    process.exitCode = 1;
  } else {
    throw fault;
  }
}
