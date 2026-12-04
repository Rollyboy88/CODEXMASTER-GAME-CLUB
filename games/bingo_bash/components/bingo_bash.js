"use strict";

window.GameModules = window.GameModules || {};
window.GameModules["bingo_bash"] = {
  slug: "bingo_bash",
  name: "Bingo Bash",
  open(theme) { launchCatalogGame(theme, "bingo_bash"); }
};
