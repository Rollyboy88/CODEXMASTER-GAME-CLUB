"use strict";

window.GameModules = window.GameModules || {};
window.GameModules["coin_flip"] = {
  slug: "coin_flip",
  name: "Coin Flip",
  open(theme) { launchCatalogGame(theme, "coin_flip"); }
};
