"use strict";

/**
 * Codexmaster Game Club — Server API & On-Demand Game Downloader Bridge
 * Backend: https://galexy.zutech.online/api
 *
 * - Teen Patti is built-in (requires_download = false, opens instantly).
 * - All other games require on-demand ZIP download before first launch.
 * - Every user login, bet, win, record, deposit, withdraw, and game download
 *   is synced to MySQL via REST API so full history is tracked per user.
 */
(function () {
  const API_BASE = "https://galexy.zutech.online/api";
  const TOKEN_KEY = "codexmaster-api-token";
  const WEB_DL_KEY = "codexmaster-web-downloaded";
  const DEVICE_KEY = "codexmaster-device-id";

  const REAL_LAUNCHERS = {
    teen_patti: "openTeenPattiLobby",
    dragon_tiger: "openDragonTigerArena",
    street_race: "openStreetRace",
    aviator: "openAviator",
    crystal_mines: "openMinesArena",
    car_roulette: "openCarRouletteArena",
    chicken_road: "openChickenRoadArena",
    andar_bahar: "openAndarBaharArena",
    ludo_royal: "openLudoBetLobby",
    horse_racing: "openHorseRacingArena",
    cricket_star: "openCricketStarArena",
    roulette_vip: "openRoyalRouletteArena",
    jhandi_munda: "openJhandiMundaArena",
    "7_up_down": "openSevenUpArena",
  };

  function slugFromName(name) {
    const overrides = {
      Mines: "crystal_mines",
      "Ludo Royale": "ludo_royal",
      "Royal Roulette": "roulette_vip",
      "Pool 8-Ball": "pool_8_ball",
    };
    if (overrides[name]) return overrides[name];
    return String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
  }

  function getDeviceId() {
    let id = null;
    try { id = localStorage.getItem(DEVICE_KEY); } catch {}
    if (!id) {
      id = "dev-" + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
      try { localStorage.setItem(DEVICE_KEY, id); } catch {}
    }
    return id;
  }

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
  }
  function setToken(t) {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {}
  }

  function getWebDownloaded() {
    try {
      const arr = JSON.parse(localStorage.getItem(WEB_DL_KEY) || "[]");
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }
  function addWebDownloaded(slug) {
    const s = getWebDownloaded();
    s.add(slug);
    try { localStorage.setItem(WEB_DL_KEY, JSON.stringify([...s])); } catch {}
  }

  let catalogMap = {};
  let syncQueue = Promise.resolve();
  let lastSyncedCash = null;
  let suppressSync = false;
  let activeDownloadSlug = null;
  let activeDownloadCb = null;

  window.__activeGameSlug = "lobby";

  async function apiFetch(path, options = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    const token = getToken();
    if (token) headers["Authorization"] = "Bearer " + token;
    const res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
    const data = await res.json().catch(() => ({ ok: false, error: "Invalid JSON response" }));
    return { status: res.status, data };
  }

  function isGameDownloaded(slug) {
    if (slug === "teen_patti") return true;
    const meta = catalogMap[slug];
    if (meta && meta.requires_download === false) return true;
    if (window.CodexDownloader && typeof window.CodexDownloader.isDownloaded === "function") {
      try { return Boolean(window.CodexDownloader.isDownloaded(slug)); } catch { return false; }
    }
    return getWebDownloaded().has(slug);
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b <= 0) return "";
    if (b >= 1048576) return (b / 1048576).toFixed(1) + " MB";
    return Math.max(1, Math.round(b / 1024)) + " KB";
  }

  // Inject compact styles for download modal, tile badges, and history modal
  const css = document.createElement("style");
  css.textContent = `
    .with-tile-art .tile .cxg-dl-badge,.tile .cxg-dl-badge{position:absolute;top:5px;right:5px;z-index:4;display:inline-flex !important;align-items:center;gap:3px;
      padding:2px 7px;border-radius:99px;font-size:10px;font-weight:800;letter-spacing:.2px;font-style:normal;line-height:1.25;
      background:rgba(15,8,32,.88);color:#f6c453;border:1px solid rgba(246,196,83,.65);
      box-shadow:0 2px 8px rgba(0,0,0,.55);pointer-events:none;white-space:nowrap}
    .with-tile-art .tile .cxg-dl-badge.is-ready,.tile .cxg-dl-badge.is-ready{background:rgba(20,83,45,.92);color:#86efac;border-color:rgba(134,239,172,.6)}
    .with-tile-art .tile .cxg-dl-badge.is-builtin,.tile .cxg-dl-badge.is-builtin{background:rgba(124,64,171,.94);color:#fde68a;border-color:rgba(253,230,138,.65)}
    #cxg-dl-modal{background:linear-gradient(160deg,#1e103b,#120824);color:#f5f2ff;border:1px solid rgba(246,196,83,.45);
      border-radius:20px;padding:22px 24px;width:min(380px,90vw);max-width:92vw;
      box-shadow:0 24px 60px rgba(0,0,0,.7);margin:auto;font-family:inherit}
    #cxg-dl-modal::backdrop{background:rgba(5,2,14,.78);backdrop-filter:blur(4px)}
    .cxg-dl-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}
    .cxg-dl-ico{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;font-size:28px;
      border:1px solid rgba(255,255,255,.18);flex-shrink:0}
    .cxg-dl-head h3{margin:0;font-size:18px;color:#fff}
    .cxg-dl-head small{color:#c4b5fd;font-size:12px}
    .cxg-dl-info{font-size:13px;color:#d8ccf5;margin-bottom:14px;line-height:1.45}
    .cxg-dl-track{height:12px;background:#0b0518;border-radius:99px;overflow:hidden;border:1px solid #35235c;margin-bottom:8px}
    .cxg-dl-fill{height:100%;width:0%;background:linear-gradient(90deg,#f6c453,#fbbf24,#22c55e);transition:width .15s linear}
    .cxg-dl-pct{font-size:12px;color:#fde68a;text-align:right;min-height:16px;margin-bottom:14px}
    .cxg-dl-btns{display:flex;gap:10px;justify-content:flex-end}
    .cxg-dl-btns button{padding:10px 18px;border-radius:12px;border:0;font-weight:800;font-size:14px;cursor:pointer}
    .cxg-dl-cancel{background:#2a194d;color:#e9d5ff}
    .cxg-dl-go{background:linear-gradient(135deg,#f6c453,#df9816);color:#1a0f00}
    .cxg-dl-go:disabled{opacity:.55;cursor:not-allowed}
    #cxg-hist-modal{background:#140a28;color:#f5f2ff;border:1px solid rgba(246,196,83,.45);border-radius:18px;
      padding:18px;width:min(680px,94vw);max-height:86vh;overflow:auto;margin:auto;font-family:inherit}
    #cxg-hist-modal::backdrop{background:rgba(5,2,14,.8)}
    .cxg-htabs{display:flex;gap:8px;margin:10px 0 12px}
    .cxg-htabs button{padding:7px 14px;border-radius:10px;border:1px solid #3b2669;background:#1f123d;color:#c4b5fd;font-weight:700;cursor:pointer}
    .cxg-htabs button.active{background:#f6c453;color:#1a0f00;border-color:#f6c453}
    .cxg-hrow{display:flex;justify-content:space-between;align-items:center;padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px;gap:10px}
    .cxg-hrow .pos{color:#86efac;font-weight:700}
    .cxg-hrow .neg{color:#fda4af;font-weight:700}
  `;
  document.head.append(css);

  function showDownloadModal(theme, slug, meta, onReady) {
    const existing = document.getElementById("cxg-dl-modal");
    if (existing) existing.remove();
    const dlg = document.createElement("dialog");
    dlg.id = "cxg-dl-modal";
    const sizeLabel = formatBytes(meta?.zip_size_bytes || 0) || "Asset Pack";
    const name = theme?.[0] || meta?.name || slug;
    const icon = theme?.[1] || meta?.icon || "🎮";
    const color = theme?.[3] || meta?.color || "#7c40ab";

    dlg.innerHTML = `
      <div class="cxg-dl-head">
        <div class="cxg-dl-ico" style="background:${color}">${icon}</div>
        <div><h3>${name}</h3><small>${meta?.category || theme?.[2] || "Game"} · ${sizeLabel}</small></div>
      </div>
      <div class="cxg-dl-info">Download this game pack once from the server to play anytime. (Teen Patti requires no download.)</div>
      <div class="cxg-dl-track"><div class="cxg-dl-fill" id="cxg-dl-fill"></div></div>
      <div class="cxg-dl-pct" id="cxg-dl-pct">Ready to download</div>
      <div class="cxg-dl-btns">
        <button type="button" class="cxg-dl-cancel" id="cxg-dl-cancel">Cancel</button>
        <button type="button" class="cxg-dl-go" id="cxg-dl-go">⬇ Download &amp; Play</button>
      </div>
    `;
    document.body.append(dlg);
    dlg.showModal();

    const fill = dlg.querySelector("#cxg-dl-fill");
    const pct = dlg.querySelector("#cxg-dl-pct");
    const goBtn = dlg.querySelector("#cxg-dl-go");
    const cancelBtn = dlg.querySelector("#cxg-dl-cancel");

    const close = () => {
      activeDownloadSlug = null;
      activeDownloadCb = null;
      if (dlg.open) dlg.close();
      dlg.remove();
    };
    cancelBtn.onclick = close;

    const finishSuccess = () => {
      fill.style.width = "100%";
      pct.textContent = "Installed! Launching…";
      apiFetch("/games/mark-downloaded", { method: "POST", body: JSON.stringify({ slug }) }).catch(() => {});
      refreshTileBadges();
      setTimeout(() => {
        close();
        onReady();
      }, 280);
    };

    goBtn.onclick = async () => {
      goBtn.disabled = true;
      cancelBtn.disabled = true;
      pct.textContent = "Connecting…";
      const zipUrl = meta?.zip_url || (`https://galexy.zutech.online/downloads/${slug}.zip`);
      const sha256 = meta?.zip_sha256 || "";

      if (window.CodexDownloader && typeof window.CodexDownloader.downloadGame === "function") {
        activeDownloadSlug = slug;
        activeDownloadCb = (ok, err) => {
          if (ok) {
            finishSuccess();
          } else {
            pct.textContent = "Failed: " + (err || "network error");
            goBtn.disabled = false;
            cancelBtn.disabled = false;
            activeDownloadSlug = null;
            activeDownloadCb = null;
          }
        };
        window.CodexDownloader.downloadGame(slug, zipUrl, sha256);
        return;
      }

      // Web browser download with live progress
      try {
        const resp = await fetch(zipUrl);
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const total = Number(resp.headers.get("content-length") || meta?.zip_size_bytes || 0);
        if (resp.body && resp.body.getReader) {
          const reader = resp.body.getReader();
          let received = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            received += value.length;
            const p = total > 0 ? Math.min(99, Math.round((received / total) * 100)) : 50;
            fill.style.width = p + "%";
            pct.textContent = `Downloading… ${p}% (${formatBytes(received)}${total ? " / " + formatBytes(total) : ""})`;
          }
        } else {
          await resp.blob();
          fill.style.width = "100%";
        }
        addWebDownloaded(slug);
        finishSuccess();
      } catch (e) {
        pct.textContent = "Download failed: " + (e.message || e);
        goBtn.disabled = false;
        cancelBtn.disabled = false;
      }
    };
  }

  // Native Android progress & completion hooks
  window.__onGameDownloadProgress = function (slug, percent, doneBytes, totalBytes) {
    if (slug !== activeDownloadSlug) return;
    const fill = document.getElementById("cxg-dl-fill");
    const pct = document.getElementById("cxg-dl-pct");
    if (fill) fill.style.width = Math.min(100, Math.max(0, percent)) + "%";
    if (pct) {
      pct.textContent = percent >= 100
        ? "Extracting game files…"
        : `Downloading… ${percent}% (${formatBytes(doneBytes)}${totalBytes ? " / " + formatBytes(totalBytes) : ""})`;
    }
  };
  window.__onGameDownloadDone = function (slug, ok, err) {
    if (slug !== activeDownloadSlug) return;
    const cb = activeDownloadCb;
    activeDownloadCb = null;
    if (typeof cb === "function") cb(Boolean(ok), err || "");
  };

  function ensureCssLoaded(slug) {
    const id = "cxg-css-" + slug;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `games/${slug}/css/style.css`;
    document.head.append(link);
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[data-cxg="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.dataset.cxg = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.append(s);
    });
  }

  async function launchRealGameAfterReady(theme, slug) {
    window.__activeGameSlug = slug;
    ensureCssLoaded(slug);
    const fnName = REAL_LAUNCHERS[slug];
    if (fnName && typeof window[fnName] === "function") {
      window[fnName]();
      return;
    }
    try {
      await loadScriptOnce(`games/${slug}/components/${slug}.js`);
    } catch (e) {
      alert?.("Game load failed: " + e.message);
      return;
    }
    if (fnName && typeof window[fnName] === "function") {
      window[fnName]();
    } else if (window.GameModules?.[slug]?.open) {
      window.GameModules[slug].open(theme);
    } else if (typeof launchCatalogGame === "function") {
      launchCatalogGame(theme, slug);
    }
  }

  function refreshTileBadges() {
    const grid = document.getElementById("tiles");
    if (!grid) return;
    grid.querySelectorAll("button.tile").forEach(tile => {
      const nameEl = tile.querySelector("strong") || tile;
      const rawName = (tile.dataset.gameName || nameEl.textContent || "").trim();
      const slug = tile.dataset.gameSlug || slugFromName(rawName);
      if (!slug) return;
      if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
      let badge = tile.querySelector(".cxg-dl-badge");
      if (!badge) {
        badge = document.createElement("b");
        badge.className = "cxg-dl-badge";
        tile.append(badge);
      }
      if (slug === "teen_patti") {
        badge.className = "cxg-dl-badge is-builtin";
        badge.textContent = "FREE PLAY";
      } else if (isGameDownloaded(slug)) {
        badge.className = "cxg-dl-badge is-ready";
        badge.textContent = "✓ READY";
      } else {
        const sz = formatBytes(catalogMap[slug]?.zip_size_bytes || 0);
        badge.className = "cxg-dl-badge";
        badge.textContent = sz ? `⬇ ${sz}` : "⬇ GET";
      }
    });
  }

  async function loadGamesCatalog() {
    try {
      const { data } = await apiFetch("/games");
      if (data && data.ok && Array.isArray(data.games)) {
        const next = {};
        data.games.forEach(g => { next[g.slug] = g; });
        catalogMap = next;
        refreshTileBadges();
      }
    } catch {}
  }

  async function loginToServer(accountKey, accountType, extra = {}) {
    try {
      const payload = Object.assign({
        account_key: accountKey,
        account_type: accountType,
        device_id: getDeviceId(),
      }, extra);
      const { data } = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify(payload) });
      if (data && data.ok && data.token) {
        setToken(data.token);
        suppressSync = true;
        try {
          if (typeof wallet === "object" && data.wallet) {
            wallet.cash = Number(data.wallet.cash ?? wallet.cash);
            wallet.deposit = Number(data.wallet.deposit ?? wallet.deposit);
            wallet.bonus = Number(data.wallet.bonus ?? wallet.bonus);
            wallet.bonusCash = Number(data.wallet.bonusCash ?? wallet.bonusCash);
            wallet.referCash = Number(data.wallet.referCash ?? wallet.referCash);
            lastSyncedCash = Math.round(wallet.cash * 100) / 100;
            origSaveWallet?.();
          }
          if (typeof profile === "object" && data.user?.uid) {
            profile.id = data.user.uid;
            if (data.user.name) profile.name = data.user.name;
            saveProfile?.();
          }
          renderProfile?.();
          renderPoints?.();
        } finally {
          suppressSync = false;
        }
        loadGamesCatalog();
      }
    } catch {}
  }

  function queueBalanceDelta(delta, slug, reason) {
    if (!getToken() || Math.abs(delta) < 0.01) return;
    syncQueue = syncQueue.then(async () => {
      try {
        const { data } = await apiFetch("/game/sync", {
          method: "POST",
          body: JSON.stringify({
            game_slug: slug || window.__activeGameSlug || "lobby",
            delta: Math.round(delta * 100) / 100,
            reason: reason || "gameplay",
          }),
        });
        if (data && data.ok && typeof data.balance === "number") {
          lastSyncedCash = Math.round(data.balance * 100) / 100;
        }
      } catch {}
    });
  }

  // Wrap app.js hooks cleanly
  const origSaveWallet = typeof window.saveWallet === "function" ? window.saveWallet : null;
  if (origSaveWallet) {
    window.saveWallet = function () {
      const r = origSaveWallet.apply(this, arguments);
      if (!suppressSync && typeof wallet === "object" && typeof wallet.cash === "number") {
        const now = Math.round(wallet.cash * 100) / 100;
        if (lastSyncedCash === null) {
          lastSyncedCash = now;
        } else {
          const delta = Math.round((now - lastSyncedCash) * 100) / 100;
          if (Math.abs(delta) >= 0.01) {
            lastSyncedCash = now;
            queueBalanceDelta(delta, window.__activeGameSlug || "lobby", delta < 0 ? "bet" : "win");
          }
        }
      }
      return r;
    };
  }

  const origOpenGame = typeof window.openGame === "function" ? window.openGame : null;
  if (origOpenGame) {
    window.openGame = function (theme) {
      const slug = slugFromName(theme?.[0] || "");
      const meta = catalogMap[slug];
      if (meta && meta.is_enabled === false) {
        if (typeof status !== "undefined" && status) status.textContent = "This game is currently disabled by admin.";
        return;
      }
      // Teen Patti is ALWAYS instant (no download required)
      if (slug === "teen_patti") {
        window.__activeGameSlug = "teen_patti";
        if (typeof openTeenPattiLobby === "function") openTeenPattiLobby();
        else origOpenGame.apply(this, arguments);
        return;
      }
      const runLaunch = () => {
        if (REAL_LAUNCHERS[slug]) {
          launchRealGameAfterReady(theme, slug);
        } else {
          window.__activeGameSlug = slug;
          origOpenGame.apply(this, arguments);
        }
      };
      if (isGameDownloaded(slug)) {
        runLaunch();
      } else {
        showDownloadModal(theme, slug, meta, runLaunch);
      }
    };
  }

  const origEnterLobby = typeof window.enterLobby === "function" ? window.enterLobby : null;
  if (origEnterLobby) {
    window.enterLobby = function (account) {
      suppressSync = true;
      let r;
      try {
        r = origEnterLobby.apply(this, arguments);
        if (typeof wallet === "object" && typeof wallet.cash === "number") {
          lastSyncedCash = Math.round(wallet.cash * 100) / 100;
        }
      } finally {
        suppressSync = false;
      }
      const isMobile = typeof account === "string" && account.startsWith("phone-");
      const last4 = isMobile && typeof savedPhones === "object" ? (savedPhones[account] || "") : "";
      loginToServer(account, isMobile ? "mobile" : "guest", {
        mobile_last4: last4,
        name: typeof profile === "object" ? profile.name : "",
      });
      setTimeout(refreshTileBadges, 120);
      return r;
    };
  }

  const origRender = typeof window.render === "function" ? window.render : null;
  if (origRender) {
    window.render = function () {
      const r = origRender.apply(this, arguments);
      refreshTileBadges();
      return r;
    };
  }

  const origDecorateTile = typeof window.decorateTile === "function" ? window.decorateTile : null;
  if (origDecorateTile) {
    window.decorateTile = function (tile, theme) {
      const r = origDecorateTile.apply(this, arguments);
      if (tile && theme) {
        tile.dataset.gameName = theme[0] || "";
        tile.dataset.gameSlug = slugFromName(theme[0] || "");
      }
      return r;
    };
  }

  async function openMyHistoryModal() {
    const existing = document.getElementById("cxg-hist-modal");
    if (existing) existing.remove();
    const dlg = document.createElement("dialog");
    dlg.id = "cxg-hist-modal";
    dlg.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3 style="margin:0">📜 My History</h3>
        <button type="button" id="cxg-hclose" style="background:#2a194d;color:#fff;border:0;border-radius:8px;padding:6px 12px;cursor:pointer">✕</button>
      </div>
      <div class="cxg-htabs">
        <button type="button" data-ht="games" class="active">Game History</button>
        <button type="button" data-ht="wallet">Wallet History</button>
      </div>
      <div id="cxg-hbody" style="color:#c4b5fd;font-size:13px;padding:12px 0">Loading from server…</div>
    `;
    document.body.append(dlg);
    dlg.showModal();
    dlg.querySelector("#cxg-hclose").onclick = () => { dlg.close(); dlg.remove(); };

    let payload = { game_history: [], wallet_history: [] };
    const body = dlg.querySelector("#cxg-hbody");
    const renderTab = (t) => {
      dlg.querySelectorAll(".cxg-htabs button").forEach(b => b.classList.toggle("active", b.dataset.ht === t));
      const rows = t === "games" ? (payload.game_history || []) : (payload.wallet_history || []);
      if (!rows.length) {
        body.innerHTML = `<div style="text-align:center;padding:24px;color:#a79bc4">No ${t} history yet.</div>`;
        return;
      }
      if (t === "games") {
        body.innerHTML = rows.map(r => {
          const net = Number(r.net_amount || 0);
          return `<div class="cxg-hrow">
            <div><b>${r.game_slug}</b><br><small style="color:#a79bc4">${r.created_at} · ${r.round_id}</small></div>
            <div style="text-align:right">
              <span class="${net >= 0 ? "pos" : "neg"}">${net >= 0 ? "+" : ""}₹${net.toFixed(2)}</span><br>
              <small style="color:#a79bc4">Bal: ₹${Number(r.balance_after).toFixed(2)}</small>
            </div>
          </div>`;
        }).join("");
      } else {
        body.innerHTML = rows.map(r => {
          const amt = Number(r.amount || 0);
          return `<div class="cxg-hrow">
            <div><b>${r.tx_type}</b> · ${r.note || ""}<br><small style="color:#a79bc4">${r.created_at} · ${r.status}</small></div>
            <div style="text-align:right">
              <span class="${amt >= 0 ? "pos" : "neg"}">${amt >= 0 ? "+" : ""}₹${amt.toFixed(2)}</span><br>
              <small style="color:#a79bc4">Bal: ₹${Number(r.balance_after).toFixed(2)}</small>
            </div>
          </div>`;
        }).join("");
      }
    };
    dlg.querySelectorAll(".cxg-htabs button").forEach(b => {
      b.onclick = () => renderTab(b.dataset.ht);
    });
    try {
      const { data } = await apiFetch("/history?type=all&limit=50");
      if (data && data.ok) payload = data;
      renderTab("games");
    } catch {
      body.innerHTML = `<div style="text-align:center;padding:24px;color:#fda4af">Could not load history from server.</div>`;
    }
  }

  // Add "My History" button to More drawer if present
  const drawerItems = document.querySelector(".drawer-items");
  if (drawerItems && !document.getElementById("menu-history")) {
    const hBtn = document.createElement("button");
    hBtn.type = "button";
    hBtn.id = "menu-history";
    hBtn.innerHTML = `<span aria-hidden="true">📜</span><span>My History</span>`;
    hBtn.onclick = () => {
      document.getElementById("more-drawer")?.close?.();
      openMyHistoryModal();
    };
    drawerItems.prepend(hBtn);
  }

  // Initial catalog fetch
  loadGamesCatalog();

  window.CodexAPI = {
    API_BASE,
    getToken,
    loginToServer,
    loadGamesCatalog,
    isGameDownloaded,
    queueBalanceDelta,
    openMyHistoryModal,
    refreshTileBadges,
    recordScore: (slug, score, unit) =>
      apiFetch("/game/record", { method: "POST", body: JSON.stringify({ game_slug: slug, score, unit }) }),
    getCatalog: () => catalogMap,
  };
})();
