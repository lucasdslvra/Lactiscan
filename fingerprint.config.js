// What decides whether an update can reach an installed APK (`runtimeVersion` in app.json).
/** @type {import('@expo/fingerprint').Config} */
module.exports = {
  // The npm scripts are not part of the app: changing one must not cut the phones off updates.
  sourceSkips: ['PackageJsonScriptsAll'],
};
