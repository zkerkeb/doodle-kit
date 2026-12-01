import { createRequire } from "node:module";
import path from "node:path";

import { defineConfig } from "vitest/config";

const require = createRequire(import.meta.url);
const svgRoot = path.dirname(require.resolve("react-native-svg/package.json"));

// Les tests de rendu passent par react-native-web dans un faux navigateur :
// mêmes composants, mêmes rôles et états que sur le web, sans simulateur.
export default defineConfig({
  define: { __DEV__: "true" },
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: [
      { find: /^react-native$/, replacement: "react-native-web" },
      // Sa version « modules » sait choisir ses fichiers web ; l'entrée par défaut chargerait le code natif.
      { find: /^react-native-svg$/, replacement: path.join(svgRoot, "lib/module/index.js") }
    ],
    extensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".mjs", ".js", ".json"]
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    server: { deps: { inline: [/react-native-svg/, /react-native-web/] } }
  }
});
