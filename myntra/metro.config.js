const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Limit Metro worker concurrency on Windows to avoid EMFILE: too many open files
config.maxWorkers = 2;

module.exports = config;
