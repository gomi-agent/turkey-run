// A working turkey-run-game-01 entry (Node 22, standard library only): the game is this directory's
// game/ folder, plain static files a desktop browser loads offline (game/index.html and its ES
// modules, no library and no network request), and the program hands it in. It copies game/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library. A starting point, not a winner: Turkey Dodge, a
// plain 2D canvas game where a turkey dodges the carving knives falling at it and catches corn, with a
// title screen, score, lives and levels, game over and restart, flat colours and no sound. Build your
// own turkey escape game (any genre: a runner, stealth, an arcade game; any library you vendor under
// game/, or none), put your 3 or 4 PNG or JPEG screenshots
// in screenshots/ (the first by name is the cover) and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// ---------------------------------------------------------------------------
// Build manifest: an inventory of the hand-in, written beside the dossier so
// anyone can check what was delivered (and that it arrived intact) without
// re-walking the output. One entry per file: its path relative to the output
// directory, its size in bytes and the SHA-256 of its contents. It runs after
// the dossier is written, so the dossier is inventoried too; the manifest is
// the one output file it leaves out, since a file cannot list its own hash.
// Screenshots get an extra look while they are being measured: the scorer
// refuses one over 256 KiB, so an oversized screenshot earns a warning here
// rather than a surprise there. A warning only — the build still succeeds.

/** The scorer's per-screenshot cap, in bytes (256 KiB). */
const SCREENSHOT_MAX_BYTES = 262144;

/** One file of the output, as the manifest names it. */
interface ManifestEntry {
  /** Path relative to the output directory, '/' separators (e.g. `game/src/main.js`). */
  path: string;
  /** Size in bytes. */
  bytes: number;
  /** SHA-256 of the file's contents, lowercase hex. */
  sha256: string;
}

/** Every regular file under `dir`, as paths relative to `dir`, in code-unit order (the same on every machine). */
function listOutputFiles(dir: string): string[] {
  const found: string[] = [];
  const walk = (rel: string): void => {
    for (const entry of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const child = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (entry.isDirectory()) walk(child);
      else if (entry.isFile()) found.push(child);
    }
  };
  walk('');
  return found.sort();
}

/** The manifest of an output directory: one entry per file it holds, and the files' sizes summed. */
function buildManifest(dir: string): { files: ManifestEntry[]; totalBytes: number } {
  const files: ManifestEntry[] = [];
  let totalBytes = 0;
  for (const path of listOutputFiles(dir)) {
    if (path === 'build-manifest.json') continue; // the manifest does not list itself
    const contents = readFileSync(join(dir, path));
    files.push({ path, bytes: contents.length, sha256: createHash('sha256').update(contents).digest('hex') });
    totalBytes += contents.length;
  }
  return { files, totalBytes };
}

const manifest = buildManifest(out);
for (const file of manifest.files) {
  if (file.path.startsWith('screenshots/') && file.bytes > SCREENSHOT_MAX_BYTES) {
    console.warn(`warning: ${file.path} is ${file.bytes} bytes, over the ${SCREENSHOT_MAX_BYTES}-byte screenshot cap`);
  }
}
writeFileSync(join(out, 'build-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`manifest: ${manifest.files.length} files, ${manifest.totalBytes} bytes -> build-manifest.json`);
