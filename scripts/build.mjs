import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const extensionRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const targets = ['chrome', 'firefox'];

const versionArg = process.argv.find((arg) => arg.startsWith('--version='));
const version = versionArg?.split('=')[1];

if (!version) {
  throw new Error('Missing --version argument');
}

if (!/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error(`Invalid semantic version: ${version}`);
}

const icons = {
  'icon-16.png': 'assets/favicon/favicon-16x16.png',
  'icon-32.png': 'assets/favicon/favicon-32x32.png',
  'icon-192.png': 'assets/favicon/pwa-192x192.png',
  'icon-512.png': 'assets/favicon/pwa-512x512.png',
};

const assets = {
  'logo-landscape-dark.png': 'assets/logo/landscape_dark.png',
  'logo-landscape-light.png': 'assets/logo/landscape_light.png',
};

for (const target of targets) {
  const output = resolve(extensionRoot, 'build', target);

  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });

  // Extension source
  await cp(resolve(extensionRoot, 'src'), output, {
    recursive: true,
  });

  // Browser-specific manifest
  const manifest = JSON.parse(
    await readFile(
      resolve(extensionRoot, `manifest.${target}.json`),
      'utf8',
    ),
  );

  manifest.version = version;

  await writeFile(
    resolve(output, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  // Icons
  await mkdir(resolve(output, 'icons'), { recursive: true });

  for (const [name, source] of Object.entries(icons)) {
    await cp(
      resolve(extensionRoot, source),
      resolve(output, 'icons', name),
    );
  }

  // Other static assets
  await mkdir(resolve(output, 'assets'), { recursive: true });

  for (const [name, source] of Object.entries(assets)) {
    await cp(
      resolve(extensionRoot, source),
      resolve(output, 'assets', name),
    );
  }
}

console.log(
  `Built version ${version}: ${targets
    .map((target) => `build/${target}`)
    .join(' and ')}`,
);