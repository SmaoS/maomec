const { withAppBuildGradle } = require("expo/config-plugins");

// Ninja on Windows cannot create the long paths produced by codegen sources.
// Ask CMake to hash object paths before they reach the native tool limit.
module.exports = function withAndroidShortObjectPaths(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") return mod;
    if (!mod.modResults.contents.includes("CMAKE_OBJECT_PATH_MAX")) {
      mod.modResults.contents = mod.modResults.contents.replace(
        "    defaultConfig {",
        `    defaultConfig {
        externalNativeBuild {
            cmake {
                arguments "-DCMAKE_OBJECT_PATH_MAX=240"
            }
        }`,
      );
    }
    return mod;
  });
};
