#!/usr/bin/env node

/**
 * Ripperdoc Design System - Workspace Publisher Script
 *
 * Supports:
 *   1. Publish all with changesets / version check:
 *      pnpm run release
 *      pnpm run release:all
 *   2. Publish specific workspace(s):
 *      pnpm run release components player
 *      pnpm run release @ripperdoc-chrome77/components
 *   3. Dry-run mode:
 *      pnpm run release --dry-run
 *      pnpm run release components --dry-run
 *   4. Custom dist-tag (optional):
 *      pnpm run release --tag pre-release-beta
 */

import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const ROOT_DIR = process.cwd();

// Publishable workspace packages map (in dependency order)
const PUBLISHABLE_PACKAGES = {
  tokens: { name: '@ripperdoc-chrome77/tokens', dir: 'packages/tokens' },
  themes: { name: '@ripperdoc-chrome77/themes', dir: 'packages/themes' },
  utils: { name: '@ripperdoc-chrome77/utils', dir: 'packages/utils' },
  components: { name: '@ripperdoc-chrome77/components', dir: 'packages/components' },
  player: { name: '@ripperdoc-chrome77/player', dir: 'packages/player' },
};

// Aliases for full scoped names
const SCOPED_NAME_MAP = Object.fromEntries(
  Object.entries(PUBLISHABLE_PACKAGES).map(([shortKey, item]) => [item.name, shortKey])
);

function printHelp() {
  console.log(`
Ripperdoc Design System - Workspace Publisher

Usage:
  pnpm run release                 Publish all workspaces with new versions / changesets
  pnpm run release:all             Publish all workspaces with new versions / changesets
  pnpm run release <pkgs...>       Publish specific workspace(s) (e.g., pnpm run release components player)
  pnpm run release --dry-run       Simulate publishing without pushing to npm
  pnpm run release --skip-checks   Skip pre-publish checks (build/typecheck/test)
  pnpm run release --tag <tag>     Publish under a specific npm dist-tag (e.g., pre-release-beta, latest)

Available Workspaces:
  tokens     -> @ripperdoc-chrome77/tokens
  themes     -> @ripperdoc-chrome77/themes
  utils      -> @ripperdoc-chrome77/utils
  components -> @ripperdoc-chrome77/components
  player     -> @ripperdoc-chrome77/player
`);
}

async function isVersionPublished(packageName, version) {
  try {
    const encoded = encodeURIComponent(packageName);
    const url = `https://registry.npmjs.org/${encoded}`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });

    if (res.status === 404) {
      // Package does not exist yet on npm -> definitely new
      return false;
    }

    if (res.ok) {
      const data = await res.json();
      if (data.versions && data.versions[version]) {
        return true;
      }
      return false;
    }

    // Fallback: try npm view
    const output = execSync(`npm view ${packageName}@${version} version --json`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return output.trim().includes(version);
  } catch {
    // If npm view errors with E404, it's not published
    return false;
  }
}

function checkNpmAuth(isDryRun = false) {
  try {
    const user = execSync('npm whoami', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
    console.log(`👤 Authenticated npm user: ${user}`);
    return user;
  } catch {
    if (isDryRun) {
      console.warn('⚠️  Warning: Not logged in to npm (`npm whoami` failed). Proceeding in dry-run mode.\n');
      return null;
    }
    console.error('\n❌ NPM Authentication Error: You are not logged in to npm.');
    console.error('   Please run `npm login` first before running the release/publish script.');
    console.error('   Run with `--dry-run` if you only wish to preview the release flow.\n');
    process.exit(1);
  }
}

function getPendingChangesets() {
  const changesetDir = resolve(ROOT_DIR, '.changeset');
  if (!existsSync(changesetDir)) return [];
  return readdirSync(changesetDir).filter(
    (file) => file.endsWith('.md') && file.toLowerCase() !== 'readme.md'
  );
}

function hasPendingChangesets() {
  return getPendingChangesets().length > 0;
}

function runPreflightChecks() {
  const checks = [
    { name: 'build', cmd: 'pnpm run build' },
    { name: 'typecheck', cmd: 'pnpm run typecheck:all' },
    { name: 'test', cmd: 'pnpm run test' },
  ];
  console.log('\n🔍 Running pre-publish checks...\n');
  for (const { name, cmd } of checks) {
    console.log(`▶ ${name}`);
    try {
      execSync(cmd, { stdio: 'inherit', cwd: ROOT_DIR });
      console.log(`✅ ${name} passed\n`);
    } catch {
      console.error(`\n❌ Pre-publish check failed: ${name}`);
      console.error('   Fix the issues above, then re-run the publish script.');
      process.exit(1);
    }
  }
  console.log('✅ All pre-publish checks passed.\n');
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exit(0);
  }

  const isDryRun = args.includes('--dry-run');
  const skipChecks = args.includes('--skip-checks');

  let distTag = null;
  const cleanArgs = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--dry-run' || arg === '--all' || arg === '--skip-checks' || arg === '--') {
      continue;
    }
    if (arg === '--tag' && args[i + 1]) {
      distTag = args[++i];
      continue;
    }
    if (arg.startsWith('--tag=')) {
      distTag = arg.slice('--tag='.length);
      continue;
    }
    cleanArgs.push(arg);
  }

  const isAll = args.includes('--all') || cleanArgs.length === 0 || cleanArgs.includes('all');

  // Determine target packages
  let targetKeys = [];

  if (isAll) {
    targetKeys = Object.keys(PUBLISHABLE_PACKAGES);
  } else {
    for (const rawArg of cleanArgs) {
      for (const part of rawArg.split(',')) {
        const normalized = part.toLowerCase().trim();
        if (!normalized) continue;
        if (PUBLISHABLE_PACKAGES[normalized]) {
          targetKeys.push(normalized);
        } else if (SCOPED_NAME_MAP[normalized]) {
          targetKeys.push(SCOPED_NAME_MAP[normalized]);
        } else {
          console.error(`❌ Unknown workspace package: "${part}"`);
          console.error(`Valid options: ${Object.keys(PUBLISHABLE_PACKAGES).join(', ')}`);
          process.exit(1);
        }
      }
    }
  }

  // Deduplicate
  targetKeys = [...new Set(targetKeys)];

  console.log('='.repeat(65));
  console.log(`📦 Ripperdoc Design System Publisher ${isDryRun ? '(DRY RUN)' : ''}`);
  console.log('='.repeat(65));

  // Step 0: Preflight NPM Authentication Gate
  checkNpmAuth(isDryRun);

  // Pre-publish validation gate
  if (skipChecks) {
    console.log('⏭️  Skipping pre-publish checks (--skip-checks passed).\n');
  } else {
    runPreflightChecks();
  }

  // 1. If publishing all, check and apply pending changesets
  if (isAll && hasPendingChangesets()) {
    const pendingFiles = getPendingChangesets();
    console.log(`\n🦋 Found ${pendingFiles.length} pending changeset(s): ${pendingFiles.join(', ')}`);
    if (isDryRun) {
      console.log('🔍 Dry Run: Preserving pending changeset files in .changeset/ (will be applied automatically on real publish).');
      try {
        execSync('pnpm changeset status', { stdio: 'inherit', cwd: ROOT_DIR });
      } catch {
        // Ignore status display errors
      }
    } else {
      console.log('🦋 Applying version bumps via `pnpm changeset version`...');
      try {
        execSync('pnpm changeset version', { stdio: 'inherit', cwd: ROOT_DIR });
        console.log('🔨 Rebuilding monorepo after changeset versioning...');
        execSync('pnpm run build', { stdio: 'inherit', cwd: ROOT_DIR });
      } catch (err) {
        console.error('❌ Failed to process changesets or rebuild packages:', err.message);
        process.exit(1);
      }
    }
  }

  console.log(`\n🔍 Checking ${targetKeys.length} package(s) against npm registry...\n`);

  const results = [];

  for (const key of targetKeys) {
    const pkgInfo = PUBLISHABLE_PACKAGES[key];
    const pkgJsonPath = resolve(ROOT_DIR, pkgInfo.dir, 'package.json');
    const pkgJson = JSON.parse(readFileSync(pkgJsonPath, 'utf8'));
    const { name, version } = pkgJson;

    // Guard: ensure dist/ exists before attempting to publish
    const distPath = join(ROOT_DIR, pkgInfo.dir, 'dist');
    if (!existsSync(distPath)) {
      console.error(`❌ [NO DIST] ${name}@${version} — run 'pnpm run build' first`);
      results.push({ name, version, status: 'FAILED (no dist/)' });
      continue;
    }

    const alreadyPublished = await isVersionPublished(name, version);

    if (alreadyPublished && !(isDryRun && hasPendingChangesets())) {
      console.log(`⏭️  [SKIPPED] ${name}@${version} is already published on npm.`);
      results.push({ name, version, status: 'SKIPPED (Already Published)' });
      continue;
    }

    console.log(`🚀 [PUBLISHING] ${name}@${version} ${isDryRun ? '(Dry Run)' : ''}...`);

    try {
      const tagFlag = distTag ? `--tag ${distTag}` : '';
      const dryRunFlag = isDryRun ? '--dry-run' : '';
      const publishCmd = `pnpm --filter ${name} publish --access public --no-git-checks ${tagFlag} ${dryRunFlag}`.trim();
      execSync(publishCmd, { stdio: 'inherit', cwd: ROOT_DIR });
      console.log(`✅ [SUCCESS] ${name}@${version} published successfully!\n`);
      results.push({
        name,
        version: isDryRun && hasPendingChangesets() ? `${version} (+changeset)` : version,
        status: isDryRun ? 'SUCCESS (Dry Run)' : 'PUBLISHED',
      });
    } catch (err) {
      console.error(`❌ [FAILED] Could not publish ${name}@${version}:`);
      console.error(err.message);
      results.push({ name, version, status: 'FAILED' });
    }
  }

  console.log('\n' + '='.repeat(65));
  console.log('📊 Publish Summary');
  console.log('='.repeat(65));
  console.table(results);

  const hasFailures = results.some((r) => r.status.startsWith('FAILED'));
  if (hasFailures) {
    console.error('\n⚠️ Some packages failed to publish. Ensure you are logged into npm (run `npm login`).');
    process.exit(1);
  } else {
    console.log('\n🎉 All operations completed successfully.');
  }
}

main().catch((err) => {
  console.error('Fatal error during publish execution:', err);
  process.exit(1);
});
