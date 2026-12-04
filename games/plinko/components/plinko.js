"use strict";

window.GameModules = window.GameModules || {};
window.GameModules["plinko"] = {
  slug: "plinko",
  name: "Plinko",
  open(theme) { launchCatalogGame(theme, "plinko"); }
};
