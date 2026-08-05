// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// expo-sqlite's web build (used by expo-sqlite/kv-store and
// expo-sqlite/localStorage/install) loads a wa-sqlite .wasm file — Metro
// needs it registered as a bundleable asset. See
// https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/#web-setup
config.resolver.assetExts.push('wasm');

module.exports = config;
