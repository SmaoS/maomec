// Keep the ads SDK out of Android Pro, which never loads or displays ads.
// Match the default variant used by app.config.ts.
module.exports = {
  dependencies: {
    ...(process.env.APP_VARIANT !== "free"
      ? { "react-native-google-mobile-ads": { platforms: { android: null } } }
      : {}),
  },
};
