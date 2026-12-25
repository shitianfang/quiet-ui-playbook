#!/usr/bin/env node
/**
 * Quiet UI Playbook — Zero-Dependency UI Guardrail Script
 *
 * Usage:
 *   node scripts/check-ui.mjs [target-directory]
 *
 * Catches common Vibe Coding UI entropy:
 *   1. Hardcoded #hex / rgb() / hsl() colors outside token definition files
 *   2. Mixed Tailwind neutral gray palettes (gray / slate / zinc / neutral / stone)
 *   3. Arbitrary Tailwind spacing/sizing values like p-[13px] or text-[15px]
 *   4. !important patch-ups in stylesheets
 */

import { readdir, readFile } from 'node:fs/promises';
import { extname, relative, resolve } from 'node:path';

const targetDir = resolve(process.cwd(), process.argv[2] ?? 'src');
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.astro']);
const TOKEN_FILES = new Set(['theme.css', 'tones.css', 'tokens.css', 'variables.css']);
const STYLE_EXTS = new Set(['.css', '.scss']);
const CODE_EXTS = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html']);

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else {
      files.push(full);
    }
  }
  return files;
}

function stripCssComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '');
}

const files = await walk(targetDir);
const violations = [];
const grayFamiliesUsed = new Map();

for (const absPath of files) {
  const ext = extname(absPath).toLowerCase();
  if (!STYLE_EXTS.has(ext) && !CODE_EXTS.has(ext)) continue;

  const rel = relative(process.cwd(), absPath).replaceAll('\\', '/');
  const baseName = rel.split('/').at(-1);
  const raw = await readFile(absPath, 'utf8');

  if (STYLE_EXTS.has(ext)) {
    const cleaned = stripCssComments(raw);
    const lines = cleaned.split(/\r?\n/);

    // 1. Check hardcoded colors outside token files
    if (!TOKEN_FILES.has(baseName)) {
      lines.forEach((line, i) => {
        if (/^\s*--[\w-]+\s*:/.test(line)) return; // allow custom property definitions if intentional
        const colorMatch = line.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/);
        if (colorMatch) {
          violations.push(
            `${rel}:${i + 1} — Hardcoded color "${colorMatch[0]}" outside token files. Use a semantic CSS variable from theme.css.`,
          );
        }
      });
    }

    // 2. Check !important patch-ups (allow inside @media (prefers-reduced-motion))
    let reducedMotionDepth = 0;
    lines.forEach((line, i) => {
      if (line.includes('prefers-reduced-motion')) {
        reducedMotionDepth = 1;
      } else if (reducedMotionDepth > 0) {
        for (const ch of line) {
          if (ch === '{') reducedMotionDepth++;
          else if (ch === '}') reducedMotionDepth--;
        }
      }
      if (line.includes('!important') && reducedMotionDepth <= 0) {
        violations.push(
          `${rel}:${i + 1} — Avoid "!important". Fix specificity or style ownership at the shared layer.`,
        );
      }
    });
  }

  if (CODE_EXTS.has(ext)) {
    const lines = raw.split(/\r?\n/);
    lines.forEach((line, i) => {
      // 3. Detect arbitrary Tailwind spacing/radius/text values
      const arbitrary = line.match(/\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|rounded|text)-\[\d+px\]/g);
      if (arbitrary) {
        violations.push(
          `${rel}:${i + 1} — Arbitrary pixel utility (${arbitrary.join(', ')}). Stick to the 4px/8px scale.`,
        );
      }

      // 4. Track Tailwind neutral gray families
      const grays = line.matchAll(/\b(?:bg|text|border|ring)-(slate|gray|zinc|neutral|stone)-\d{2,3}\b/g);
      for (const match of grays) {
        const family = match[1];
        if (!grayFamiliesUsed.has(family)) grayFamiliesUsed.set(family, new Set());
        grayFamiliesUsed.get(family).add(rel);
      }
    });
  }
}

if (grayFamiliesUsed.size > 1) {
  const summary = [...grayFamiliesUsed.entries()]
    .map(([fam, fileSet]) => `${fam} (${fileSet.size} files)`)
    .join(', ');
  violations.push(
    `Global — Mixed neutral gray palettes detected: ${summary}. Pick ONE gray scale across the entire app.`,
  );
}

if (violations.length > 0) {
  console.error(`\n[check-ui] Found ${violations.length} UI consistency violation(s):\n`);
  for (const v of violations) console.error(`  ✗ ${v}`);
  console.error('');
  process.exitCode = 1;
} else {
  console.log(`[check-ui] Passed cleanly across ${files.length} scanned file(s).`);
}
