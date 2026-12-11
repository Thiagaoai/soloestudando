const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expo,
  { ignores: ["android/**", "ios/**", "dist/**"] },
  // O leitor limpa o estado da tradução e do versículo ao trocar a passagem.
  { files: ["src/app/ler/**/*.tsx"], rules: { "react-hooks/set-state-in-effect": "warn" } },
]);
