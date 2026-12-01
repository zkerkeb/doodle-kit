const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

config.watchFolders = Array.from(new Set([...(config.watchFolders || []), workspaceRoot]));

// Une seule copie de React et de React Native, même quand le paquet est lu depuis le dossier voisin.
config.resolver = {
  ...config.resolver,
  extraNodeModules: {
    ...config.resolver.extraNodeModules,
    react: path.resolve(projectRoot, "node_modules/react"),
    "react-dom": path.resolve(projectRoot, "node_modules/react-dom"),
    "react-native": path.resolve(projectRoot, "node_modules/react-native"),
    "react-native-svg": path.resolve(projectRoot, "node_modules/react-native-svg"),
    "react-native-web": path.resolve(projectRoot, "node_modules/react-native-web")
  },
  nodeModulesPaths: [path.resolve(projectRoot, "node_modules"), path.resolve(workspaceRoot, "node_modules")]
};

// En développement, la démo lit les sources du kit plutôt que sa version construite : chaque modification se voit aussitôt.
// Une app qui installe le paquet n'a rien de tout cela à faire.
const kitSources = {
  "doodle-kit": path.resolve(workspaceRoot, "packages/doodle-kit/src/index.ts"),
  "doodle-kit/fonts": path.resolve(workspaceRoot, "packages/doodle-kit/src/fonts.ts")
};

// Une seule copie des modules qui parlent au code natif : le kit a ses propres dépendances de développement,
// et deux copies d'Expo ou de React Native dans le même programme ne se voient pas l'une l'autre.
const singletons = ["expo", "expo-asset", "expo-font", "expo-modules-core", "react", "react-dom", "react-native", "react-native-svg", "react-native-web"];
const demoEntry = path.join(projectRoot, "index.ts");

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (kitSources[moduleName]) {
    return { filePath: kitSources[moduleName], type: "sourceFile" };
  }
  const shared = singletons.some((name) => moduleName === name || moduleName.startsWith(`${name}/`));
  if (shared && !context.originModulePath.startsWith(projectRoot)) {
    return context.resolveRequest({ ...context, originModulePath: demoEntry }, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
