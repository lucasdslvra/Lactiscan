// Writes the EAS Update address of the linked Expo project in app.json, as
// `eas update:configure` does, but without touching anything else.
//   node scripts/configure-updates.js
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const path = join(__dirname, '..', 'app.json');
const config = JSON.parse(readFileSync(path, 'utf8'));
const projectId = config.expo.extra?.eas?.projectId;

if (!projectId) {
  console.error("app.json n'a pas d'identifiant de projet Expo : lancer d'abord eas init.");
  process.exit(1);
}

config.expo.updates = { ...config.expo.updates, url: `https://u.expo.dev/${projectId}` };
writeFileSync(path, `${JSON.stringify(config, null, 2)}\n`);
