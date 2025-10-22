// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Mở rộng cấu hình mặc định để nhận diện các file .lrc
config.resolver.assetExts.push('lrc');

module.exports = config;