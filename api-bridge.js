"use strict";

/**
 * Galaxy Club — Server API & On-Demand Game Downloader Bridge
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
    const res = await fetch(API_BASE + path, Object.assign({ cache: "no-store" }, options, { headers }));
    const data = await res.json().catch(() => ({ ok: false, error: "Invalid JSON response" }));
    return { status: res.status, data };
  }

  function isGameDownloaded(slug) {
    if (slug === "teen_patti") return true;
    const meta = catalogMap[slug];
    if (meta && meta.requires_download === false) return true;
    if (window.CodexDownloader && typeof window.CodexDownloader.isDownloaded === "function") {
      try {
        if (!window.CodexDownloader.isDownloaded(slug)) return false;
        // Auto-refresh game ZIP when server publishes a newer zip_sha256
        if (meta && meta.zip_sha256 && typeof window.CodexDownloader.getInstalledHash === "function") {
          const installed = String(window.CodexDownloader.getInstalledHash(slug) || "").trim();
          if (installed && installed !== "ok" && installed !== String(meta.zip_sha256).trim()) {
            return false;
          }
          // Force one-time upgrade for controlled games if installed before sha tracking
          if ((installed === "" || installed === "ok") && [
            "aviator", "dragon_tiger", "andar_bahar", "chicken_road",
            "horse_racing", "car_roulette", "roulette_vip", "7_up_down",
            "jhandi_munda", "street_race", "crystal_mines", "cricket_star", "ludo_royal"
          ].includes(slug)) {
            return false;
          }
        }
        return true;
      } catch { return false; }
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
    #cxg-ticker{display:flex;align-items:center;gap:8px;margin:2px 10px 0;padding:4px 12px;border-radius:999px;
      background:linear-gradient(90deg,rgba(45,16,84,.94),rgba(24,8,48,.94));border:1px solid rgba(246,196,83,.45);
      box-shadow:0 2px 10px rgba(0,0,0,.35);overflow:hidden;cursor:pointer;font-size:12px;color:#ffe799}
    #cxg-ticker .cxg-tk-ico{flex:none;font-size:14px}
    #cxg-ticker .cxg-tk-vp{flex:1;overflow:hidden;white-space:nowrap}
    #cxg-ticker .cxg-tk-txt{display:inline-block;padding-left:100%;animation:cxgMarquee 24s linear infinite;font-weight:700;letter-spacing:.2px}
    @keyframes cxgMarquee{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}
    .cxg-feat-modal{background:radial-gradient(circle at 18% 0%,#2e145b,#120824 65%);color:#f5f2ff;
      border:1px solid rgba(246,196,83,.55);border-radius:20px;padding:18px 20px;width:min(600px,94vw);
      max-height:88vh;overflow:auto;margin:auto;font-family:inherit;box-shadow:0 24px 64px rgba(0,0,0,.78)}
    .cxg-feat-modal::backdrop{background:rgba(5,2,14,.82);backdrop-filter:blur(4px)}
    .cxg-dl-badge{display:none !important}
    .cxg-tile-ov{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;
      padding:0 8% 26%;gap:4px;background:rgba(6,14,34,.58);border-radius:inherit;pointer-events:none;transition:opacity .2s ease}
    .cxg-tile-ov:not(.is-downloading):not(.is-error){display:none !important}
    .cxg-tile-dlcircle{display:none !important}
    .cxg-tile-pct{font-size:clamp(11px,1.45vw,14px);font-weight:900;color:#86efac;
      text-shadow:0 1px 4px #000,0 0 8px rgba(0,0,0,.95);line-height:1;min-height:13px}
    .cxg-tile-bar{width:100%;height:clamp(7px,1.1vw,10px);background:rgba(5,12,28,.9);
      border:1px solid rgba(255,255,255,.55);border-radius:99px;overflow:hidden;
      box-shadow:inset 0 1px 3px rgba(0,0,0,.8)}
    .cxg-tile-bar>i{display:block;height:100%;width:0%;
      background:linear-gradient(90deg,#f59e0b,#facc15,#4ade80);border-radius:99px;transition:width .15s linear}
    .cxg-tile-ov.is-error .cxg-tile-pct{display:block;color:#fecdd3}
    .cxg-tile-ov.is-error .cxg-tile-bar{display:none}
    .cxg-dl-badge.is-ready{display:none !important}
    .cxg-dl-badge.is-builtin{display:none !important}
    .cxg-fhead{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.1)}
    .cxg-fhead h3{margin:0;font-size:18px;color:#fde68a;display:flex;align-items:center;gap:8px}
    .cxg-fclose{background:#2a194d;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:9px;padding:6px 12px;cursor:pointer;font-weight:700}
    .cxg-fgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:9px;margin:12px 0}
    .cxg-fcard{background:rgba(255,255,255,.05);border:1px solid rgba(246,196,83,.25);border-radius:13px;padding:11px;text-align:center}
    .cxg-fcard.is-hi{background:linear-gradient(155deg,rgba(246,196,83,.24),rgba(124,64,171,.28));border-color:rgba(246,196,83,.75)}
    .cxg-fcard.is-done{border-color:rgba(34,197,94,.55);background:rgba(20,83,45,.28)}
    .cxg-fcard strong{display:block;font-size:17px;color:#fde68a;margin:4px 0}
    .cxg-fcard small{color:#c4b5fd;font-size:11px}
    .cxg-fbtn{padding:8px 14px;border-radius:10px;border:0;background:linear-gradient(135deg,#f6c453,#df9816);
      color:#1a0f00;font-weight:800;font-size:12px;cursor:pointer;margin-top:6px}
    .cxg-fbtn:disabled{opacity:.48;cursor:not-allowed}
    .cxg-fbtn.sec{background:#2b1952;color:#f5f2ff;border:1px solid rgba(246,196,83,.4)}
    .cxg-xpbar{height:10px;border-radius:99px;background:#0a0417;border:1px solid #3c276b;overflow:hidden;margin:6px 0}
    .cxg-xpfill{height:100%;background:linear-gradient(90deg,#f6c453,#fbbf24,#22c55e)}
    .cxg-fmsg{font-size:12px;min-height:18px;margin-top:8px;color:#86efac;text-align:center;font-weight:700}
    .cxg-fmsg.err{color:#fda4af}
    .cxg-codebox{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#0f0722;
      border:1px dashed rgba(246,196,83,.7);border-radius:12px;padding:10px 14px;margin:10px 0}
    .cxg-codebox code{font-size:19px;font-weight:900;color:#fde68a;letter-spacing:1.4px}
    .cxg-finp{flex:1;padding:9px 12px;border-radius:10px;border:1px solid #3d286e;background:#0f0722;color:#fff;font-size:14px;text-transform:uppercase}
  `;
  document.head.append(css);

  const downloadState = {}; // slug -> { status: 'queued'|'downloading'|'error', pct: 0, err: '' }
  const dlQueue = [];
  let isProcessingQueue = false;

  const DL_SVG = `<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0-5-5m5 5 5-5M5 19h14"/></svg>`;

  function updateTileOverlay(slug) {
    const grid = document.getElementById("tiles");
    if (!grid) return;
    grid.querySelectorAll(`button.tile[data-game-slug="${slug}"]`).forEach(tile => {
      syncSingleTileVisual(tile, slug);
    });
  }

  function syncSingleTileVisual(tile, slug) {
    if (!slug) return;
    if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
    let ov = tile.querySelector(".cxg-tile-ov");
    let badge = tile.querySelector(".cxg-dl-badge");
    if (!badge) {
      badge = document.createElement("b");
      badge.className = "cxg-dl-badge";
      tile.append(badge);
    }

    const ready = slug === "teen_patti" || isGameDownloaded(slug);
    const st = downloadState[slug];
    badge.className = "cxg-dl-badge";
    badge.textContent = "";

    if (ready || !st) {
      if (ov) ov.remove();
      return;
    }

    if (!ov) {
      ov = document.createElement("div");
      ov.className = "cxg-tile-ov";
      ov.innerHTML = `<b class="cxg-tile-pct"></b><div class="cxg-tile-bar"><i></i></div>`;
      tile.append(ov);
    }

    const pctEl = ov.querySelector(".cxg-tile-pct");
    const barFill = ov.querySelector(".cxg-tile-bar > i");
    ov.classList.toggle("is-downloading", Boolean(st.status === "downloading" || st.status === "queued"));
    ov.classList.toggle("is-error", Boolean(st.status === "error"));

    if (st.status === "queued") {
      if (pctEl) pctEl.textContent = "Queued…";
      if (barFill) barFill.style.width = "0%";
    } else if (st.status === "downloading") {
      const p = Math.min(100, Math.max(0, Math.round(st.pct || 0)));
      if (pctEl) pctEl.textContent = p >= 100 ? "Installing…" : `${p}%`;
      if (barFill) barFill.style.width = `${p}%`;
    } else if (st.status === "error") {
      const shortErr = st.err ? String(st.err).slice(0, 22) : "";
      if (pctEl) pctEl.textContent = shortErr ? `Retry ↻\n${shortErr}` : "Retry ↻";
      if (pctEl) pctEl.style.whiteSpace = "pre-line";
      if (pctEl) pctEl.style.textAlign = "center";
      if (pctEl) pctEl.style.fontSize = shortErr ? "10px" : "";
      if (barFill) barFill.style.width = "0%";
    }
  }

  function withZipCacheBust(url, sha, version) {
    if (!url) return url;
    if (/[?&]v=/.test(url)) return url;
    const tag = String(sha || version || "").trim().slice(0, 12);
    if (!tag) return url;
    return url + (url.includes("?") ? "&" : "?") + "v=" + encodeURIComponent(tag);
  }

  function processNextDownload() {
    if (isProcessingQueue || !dlQueue.length) return;
    const item = dlQueue.shift();
    isProcessingQueue = true;
    const { slug, meta, onReady } = item;
    const rawZipUrl = meta?.zip_url || (`https://galexy.zutech.online/downloads/${slug}.zip`);
    const sha256 = meta?.zip_sha256 || "";
    const zipUrl = withZipCacheBust(rawZipUrl, sha256, meta?.version);

    downloadState[slug] = { status: "downloading", pct: 1, err: "" };
    updateTileOverlay(slug);

    const onFinish = (ok, err) => {
      isProcessingQueue = false;
      activeDownloadSlug = null;
      activeDownloadCb = null;
      if (ok) {
        delete downloadState[slug];
        apiFetch("/games/mark-downloaded", { method: "POST", body: JSON.stringify({ slug }) }).catch(() => {});
        refreshTileBadges();
        if (typeof onReady === "function" && (typeof hubScreen === "undefined" || hubScreen.hidden)) {
          setTimeout(() => {
            if (typeof hubScreen === "undefined" || hubScreen.hidden) onReady();
          }, 80);
        }
      } else {
        downloadState[slug] = { status: "error", pct: 0, err: err || "Failed" };
        updateTileOverlay(slug);
      }
      processNextDownload();
    };

    if (window.CodexDownloader && typeof window.CodexDownloader.downloadGame === "function") {
      activeDownloadSlug = slug;
      activeDownloadCb = onFinish;
      window.CodexDownloader.downloadGame(slug, zipUrl, sha256);
      return;
    }

    // Web browser inline download with live progress bar inside tile
    (async () => {
      try {
        const resp = await fetch(zipUrl);
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const total = Number(resp.headers.get("content-length") || meta?.zip_size_bytes || 0);
        if (resp.body && resp.body.getReader) {
          const reader = resp.body.getReader();
          let received = 0;
          let lastPct = -1;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            received += value.length;
            const p = total > 0 ? Math.min(99, Math.round((received / total) * 100)) : 50;
            if (p !== lastPct) {
              lastPct = p;
              downloadState[slug] = { status: "downloading", pct: p, err: "" };
              updateTileOverlay(slug);
            }
          }
        } else {
          await resp.blob();
        }
        addWebDownloaded(slug);
        onFinish(true, "");
      } catch (e) {
        onFinish(false, e.message || String(e));
      }
    })();
  }

  function showDownloadModal(theme, slug, meta, onReady) {
    // Inline tile download — no blocking popup modal!
    if (downloadState[slug] && (downloadState[slug].status === "downloading" || downloadState[slug].status === "queued")) {
      return;
    }
    downloadState[slug] = { status: isProcessingQueue ? "queued" : "downloading", pct: 0, err: "" };
    dlQueue.push({ slug, meta, onReady });
    updateTileOverlay(slug);
    processNextDownload();
  }

  // Native Android progress & completion hooks (inline inside game tile)
  window.__onGameDownloadProgress = function (slug, percent) {
    downloadState[slug] = { status: "downloading", pct: Math.min(100, Math.max(0, percent)), err: "" };
    updateTileOverlay(slug);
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
      syncSingleTileVisual(tile, slug);
    });
  }

  function openCustomUrlGame(meta) {
    const existing = document.getElementById("cxg-url-game");
    if (existing) existing.remove();
    const dlg = document.createElement("dialog");
    dlg.id = "cxg-url-game";
    dlg.className = "cxg-url-game";
    const safeName = String(meta.name || "Game").replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
    const url = String(meta.launch_url || "");
    dlg.innerHTML = `
      <div class="cxg-ug-bar">
        <strong>${safeName}</strong>
        <div class="cxg-ug-acts">
          <button type="button" class="cxg-ug-ext">↗</button>
          <button type="button" class="cxg-ug-close">✕</button>
        </div>
      </div>
      <iframe class="cxg-ug-frame" src="${url.replace(/"/g, "&quot;")}" allow="autoplay; fullscreen; payment" allowfullscreen></iframe>
    `;
    dlg.querySelector(".cxg-ug-close").onclick = () => { dlg.close(); dlg.remove(); window.__activeGameSlug = "lobby"; };
    dlg.querySelector(".cxg-ug-ext").onclick = () => {
      if (window.CodexDownloader?.openExternal) window.CodexDownloader.openExternal(url);
      else window.open(url, "_blank", "noopener");
    };
    document.body.append(dlg);
    window.__activeGameSlug = meta.slug || "custom";
    dlg.showModal();
  }

  function syncAdminCustomTiles() {
    const grid = document.getElementById("tiles");
    if (!grid) return;
    const allSlugs = Object.keys(catalogMap);
    // Remove stale custom tiles deleted on server
    grid.querySelectorAll("button.tile.cxg-custom-tile").forEach(el => {
      const slug = el.dataset.gameSlug || "";
      if (!catalogMap[slug]) el.remove();
    });
    // Track built-in tile slugs
    const existingMap = {};
    grid.querySelectorAll("button.tile").forEach(t => {
      if (t.classList.contains("jdb-tile")) return;
      const rawName = (t.dataset.gameName || t.querySelector("strong")?.textContent || "").trim();
      const s = t.dataset.gameSlug || slugFromName(rawName);
      if (s) {
        t.dataset.gameSlug = s;
        existingMap[s] = t;
      }
    });
    for (const slug of allSlugs) {
      const meta = catalogMap[slug];
      if (!meta) continue;
      let tile = existingMap[slug];
      if (!tile && meta.is_enabled !== false) {
        tile = document.createElement("button");
        tile.type = "button";
        tile.className = "tile cxg-custom-tile";
        tile.dataset.gameSlug = slug;
        tile.dataset.gameName = meta.name || slug;
        const bgCol = meta.color || "#1d4ed8";
        tile.style.background = `radial-gradient(circle at 50% 35%, ${bgCol}, #071739 85%)`;
        if (meta.thumb_url) {
          tile.classList.add("has-custom-thumb");
          tile.style.backgroundImage = `url("${meta.thumb_url.replace(/"/g, "")}")`;
          tile.style.backgroundSize = "cover";
          tile.style.backgroundPosition = "center";
        }
        const ico = document.createElement("span");
        ico.textContent = meta.thumb_url ? "" : (meta.icon || "🎮");
        const nm = document.createElement("strong");
        nm.textContent = meta.name || slug;
        tile.append(ico, nm);
        tile.onclick = () => {
          const live = catalogMap[slug] || meta;
          if (live.is_enabled === false) return;
          if (live.launch_url) {
            openCustomUrlGame(live);
          } else if (REAL_LAUNCHERS[slug]) {
            launchRealGameAfterReady([live.name, live.icon, live.color], slug);
          } else if (live.requires_download === false || isGameDownloaded(slug)) {
            if (typeof launchCatalogGame === "function") launchCatalogGame([live.name, live.icon, live.color], slug);
          } else {
            showDownloadModal([live.name, live.icon, live.color], slug, live);
          }
        };
        grid.append(tile);
        existingMap[slug] = tile;
      } else if (tile && tile.classList.contains("cxg-custom-tile")) {
        const nm = tile.querySelector("strong");
        if (nm && meta.name) nm.textContent = meta.name;
        const ico = tile.querySelector("span");
        if (meta.thumb_url) {
          tile.style.backgroundImage = `url("${meta.thumb_url.replace(/"/g, "")}")`;
          tile.style.backgroundSize = "cover";
          tile.style.backgroundPosition = "center";
          if (ico) ico.textContent = "";
        } else if (ico) {
          ico.textContent = meta.icon || "🎮";
        }
      }
      if (tile && meta.sort_order != null) {
        tile.style.order = String(meta.sort_order);
      }
    }
  }

  async function loadGamesCatalog() {
    try {
      const { data } = await apiFetch("/games?t=" + Date.now());
      if (data && data.ok && Array.isArray(data.games)) {
        const next = {};
        data.games.forEach(g => { next[g.slug] = g; });
        catalogMap = next;
        syncAdminCustomTiles();
        refreshTileBadges();
        applyCategoryFilter();
      }
    } catch {}
  }

  // Auto-sync live game changes from Admin Panel without rebuilding APK (every 5s while lobby is open)
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadGamesCatalog(); });
  window.addEventListener("focus", () => loadGamesCatalog());
  setInterval(() => {
    const lobby = document.querySelector("main.club-lobby");
    if (!document.hidden && lobby && !lobby.hidden) loadGamesCatalog();
  }, 5000);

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
          updateVipChip(data.user?.vip_level ?? 0);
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

  const origCloseHub = typeof window.closeHubScreen === "function" ? window.closeHubScreen : null;
  if (origCloseHub) {
    window.closeHubScreen = function () {
      const r = origCloseHub.apply(this, arguments);
      window.__activeGameSlug = "lobby";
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
      if (meta && meta.launch_url) {
        openCustomUrlGame(meta);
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
      setTimeout(() => { refreshTileBadges(); loadTicker(); }, 120);
      return r;
    };
  }

  const origRender = typeof window.render === "function" ? window.render : null;
  if (origRender) {
    window.render = function () {
      const r = origRender.apply(this, arguments);
      refreshTileBadges();
      applyCategoryFilter();
      return r;
    };
    const searchEl = document.getElementById("search");
    if (searchEl) searchEl.oninput = () => window.render();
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

  function applyServerBalance(newBal) {
    if (typeof newBal !== "number" || Number.isNaN(newBal)) return;
    suppressSync = true;
    try {
      const v = Math.round(newBal * 100) / 100;
      if (typeof wallet === "object") {
        wallet.cash = v;
        origSaveWallet?.();
      }
      lastSyncedCash = v;
      renderPoints?.();
    } finally {
      suppressSync = false;
    }
  }

  function makeFeatModal(id, title, onBody) {
    document.querySelectorAll(".cxg-feat-modal").forEach(m => m.remove());
    const dlg = document.createElement("dialog");
    dlg.id = id;
    dlg.className = "cxg-feat-modal";
    dlg.innerHTML = `<div class="cxg-fhead"><h3>${title}</h3><button type="button" class="cxg-fclose">✕</button></div><div class="cxg-fbody">Loading from server…</div><div class="cxg-fmsg"></div>`;
    document.body.append(dlg);
    dlg.querySelector(".cxg-fclose").onclick = () => { dlg.close(); dlg.remove(); };
    dlg.showModal();
    const body = dlg.querySelector(".cxg-fbody");
    const msg = dlg.querySelector(".cxg-fmsg");
    const setMsg = (t, err = false) => { msg.textContent = t; msg.className = "cxg-fmsg" + (err ? " err" : ""); };
    onBody(body, setMsg, dlg);
  }

  async function loadTicker() {
    const catHead = document.querySelector(".catalog-head");
    if (!catHead) return;
    let topRow = document.getElementById("cxg-top-row");
    if (!topRow) {
      topRow = document.createElement("div");
      topRow.id = "cxg-top-row";
      topRow.className = "cxg-top-row";
      const searchLabel = catHead.querySelector("label");
      const bar = document.createElement("div");
      bar.id = "cxg-ticker";
      bar.innerHTML = `<b class="cxg-tk-ico">📢</b><div class="cxg-tk-vp"><b class="cxg-tk-txt">Loading notices…</b></div>`;
      bar.onclick = () => openMailModal();
      topRow.append(bar);
      if (searchLabel) topRow.append(searchLabel);
      catHead.prepend(topRow);
    }
    buildCategoryTabs(catHead);
    try {
      const { data } = await apiFetch("/announcements");
      const bar = document.getElementById("cxg-ticker");
      const txtEl = bar?.querySelector(".cxg-tk-txt");
      if (data?.ok && data.tickers?.length && txtEl) {
        txtEl.textContent = data.tickers.map(t => t.message).join("   ★   ");
      }
      // Show red dot on Email button for unclaimed bonus mail
      const mailBtn = document.getElementById("footer-email");
      if (mailBtn && data?.ok) {
        const unclaimed = (data.mails || []).filter(m => m.bonus_amount > 0 && !m.claimed).length;
        let dot = mailBtn.querySelector(".cxg-mail-dot");
        if (unclaimed > 0) {
          if (!dot) {
            dot = document.createElement("b");
            dot.className = "cxg-mail-dot";
            mailBtn.append(dot);
          }
          dot.textContent = String(unclaimed);
        } else if (dot) {
          dot.remove();
        }
      }
    } catch {}
  }

  let activeCatFilter = "all";
  function applyCategoryFilter(resetScroll = false) {
    const feat = document.querySelector("section.featured");
    if (feat) {
      const tpMeta = catalogMap["teen_patti"];
      feat.style.display = (tpMeta && tpMeta.is_enabled === false) ? "none" : "";
    }
    const grid = document.getElementById("tiles");
    if (!grid) return;
    const f = String(activeCatFilter || "all").toLowerCase();
    let visibleCount = 0;
    grid.querySelectorAll("button.tile").forEach(tile => {
      if (tile.classList.contains("jdb-tile")) {
        const jdbCats = (tile.dataset.jdbCats || "all").toLowerCase().split(",");
        const show = (f === "all") || jdbCats.includes(f);
        tile.style.display = show ? "" : "none";
        if (show) visibleCount++;
        return;
      }
      const rawName = (tile.dataset.gameName || tile.querySelector("strong")?.textContent || "").trim();
      const slug = tile.dataset.gameSlug || slugFromName(rawName);
      const meta = catalogMap[slug];
      // Always hide games disabled in Admin Panel immediately
      if (meta && meta.is_enabled === false) {
        tile.style.display = "none";
        return;
      }
      if (f === "all") { tile.style.display = ""; visibleCount++; return; }
      if (f === "hot") {
        const show = !!(meta?.is_real_game || slug === "teen_patti");
        tile.style.display = show ? "" : "none";
        if (show) visibleCount++;
        return;
      }
      const cat = (meta?.category || "").toLowerCase();
      const show = cat.includes(f) || (f === "slots" && cat.includes("slot"));
      tile.style.display = show ? "" : "none";
      if (show) visibleCount++;
    });
    const emptyEl = grid.querySelector("#cxg-empty-filter");
    if (visibleCount === 0) {
      if (!emptyEl) {
        const p = document.createElement("p");
        p.id = "cxg-empty-filter";
        p.textContent = "No matching games.";
        grid.append(p);
      }
    } else if (emptyEl) {
      emptyEl.remove();
    }
    if (resetScroll) grid.scrollLeft = 0;
    if (typeof updateShelfArrows === "function") updateShelfArrows();
  }

  function buildCategoryTabs(catHead) {
    if (document.getElementById("cxg-cat-tabs")) return;
    const tabs = document.createElement("div");
    tabs.id = "cxg-cat-tabs";
    tabs.className = "cxg-cat-tabs";
    const defs = [
      ["all", "🎮 All"],
      ["hot", "🔥 Hot"],
      ["cards", "🃏 Cards"],
      ["dice", "🎲 Dice"],
      ["casino", "🎰 Casino"],
      ["slots", "🍒 Slots"],
      ["racing", "🏎 Racing"],
      ["reflex", "✈️ Crash"],
    ];
    tabs.innerHTML = defs.map(([k, lbl]) => `<button type="button" data-cat="${k}" class="${k === activeCatFilter ? "active" : ""}">${lbl}</button>`).join("");
    tabs.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => {
        activeCatFilter = btn.dataset.cat;
        tabs.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
        const grid = document.getElementById("tiles");
        const q = (document.getElementById("search")?.value || "").trim();
        if (grid && typeof window.__appendJdbTiles === "function") {
          window.__appendJdbTiles(grid, q);
        }
        applyCategoryFilter(true);
      };
    });
    catHead.append(tabs);
  }

  function updateVipChip(vipLevel) {
    const pid = document.getElementById("profile-id");
    if (!pid) return;
    let chip = document.getElementById("cxg-vip-chip");
    if (!chip) {
      chip = document.createElement("b");
      chip.id = "cxg-vip-chip";
      chip.className = "cxg-vip-chip";
      pid.insertAdjacentElement("afterend", chip);
    }
    chip.textContent = `👑 VIP ${vipLevel ?? 0}`;
  }

  function openVipModal() {
    makeFeatModal("cxg-vip-modal", "👑 VIP Club", async (body, setMsg) => {
      const { data } = await apiFetch("/vip");
      if (!data?.ok) { body.innerHTML = `<p style="color:#fda4af">${data?.error || "Login first to view VIP."}</p>`; return; }
      const next = data.next_level;
      const pct = next ? Math.min(100, Math.round((data.xp / Math.max(1, next.min_xp)) * 100)) : 100;
      body.innerHTML = `
        <div class="cxg-fcard is-hi" style="text-align:left">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="margin:0;font-size:20px">VIP ${data.vip_level} · ${data.vip_name}</strong>
            <b style="color:#86efac">Cashback ${data.cashback_pct}%</b>
          </div>
          <div class="cxg-xpbar"><div class="cxg-xpfill" style="width:${pct}%"></div></div>
          <small>${next ? `XP: ${data.xp} / ${next.min_xp} to VIP ${next.level} (${next.name})` : `Max Tier Reached · XP: ${data.xp}`}</small>
        </div>
        <div class="cxg-fgrid">
          ${["daily", "weekly", "monthly"].map(t => {
            const c = data.claims[t];
            return `<div class="cxg-fcard ${c.claimed ? "is-done" : ""}">
              <small>${t.toUpperCase()} BONUS</small>
              <strong>₹${Number(c.amount).toFixed(0)}</strong>
              <button type="button" class="cxg-fbtn" data-vclaim="${t}" ${c.claimed ? "disabled" : ""}>${c.claimed ? "✓ Claimed" : "Claim"}</button>
            </div>`;
          }).join("")}
        </div>
        <div style="max-height:200px;overflow:auto;margin-top:8px">
          ${(data.levels || []).map(l => `<div class="cxg-hrow">
            <div><b>VIP ${l.level} · ${l.name}</b> <small style="color:#a79bc4">(Min ${l.min_xp} XP)</small></div>
            <div style="text-align:right"><small style="color:#fde68a">D:₹${l.daily_bonus} W:₹${l.weekly_bonus} M:₹${l.monthly_bonus} · ${l.cashback_pct}%</small></div>
          </div>`).join("")}
        </div>`;
      body.querySelectorAll("[data-vclaim]").forEach(btn => {
        btn.onclick = async () => {
          btn.disabled = true;
          const r = await apiFetch("/vip/claim", { method: "POST", body: JSON.stringify({ type: btn.dataset.vclaim }) });
          if (r.data?.ok) {
            applyServerBalance(r.data.balance);
            btn.textContent = "✓ Claimed";
            setMsg(`Claimed ₹${r.data.amount} ${btn.dataset.vclaim} VIP bonus!`);
          } else {
            setMsg(r.data?.error || "Claim failed", true);
            btn.disabled = false;
          }
        };
      });
    });
  }

  function openDailyModal() {
    makeFeatModal("cxg-daily-modal", "🎁 7-Daily Rewards", async (body, setMsg) => {
      const { data } = await apiFetch("/daily");
      if (!data?.ok) { body.innerHTML = `<p style="color:#fda4af">${data?.error || "Login first."}</p>`; return; }
      body.innerHTML = `
        <div style="text-align:center;color:#c4b5fd;font-size:13px;margin-bottom:8px">Current Streak: <b style="color:#fde68a">${data.streak} Day(s)</b></div>
        <div class="cxg-fgrid">
          ${(data.schedule || []).map((amt, i) => {
            const day = i + 1;
            const isNext = day === data.next_day && !data.claimed_today;
            const isPast = data.claimed_today ? day <= data.streak : day < data.next_day;
            return `<div class="cxg-fcard ${isNext ? "is-hi" : (isPast ? "is-done" : "")}">
              <small>DAY ${day}</small><strong>₹${Number(amt).toFixed(0)}</strong>
              <small>${isPast ? "✓ Done" : (isNext ? "Ready!" : "Locked")}</small>
            </div>`;
          }).join("")}
        </div>
        <div style="text-align:center">
          <button type="button" class="cxg-fbtn" id="cxg-daily-go" ${data.claimed_today ? "disabled" : ""}>${data.claimed_today ? "✓ Already Claimed Today" : `Claim Day ${data.next_day} Reward`}</button>
        </div>`;
      const go = body.querySelector("#cxg-daily-go");
      if (go && !data.claimed_today) {
        go.onclick = async () => {
          go.disabled = true;
          const r = await apiFetch("/wallet/daily", { method: "POST" });
          if (r.data?.ok) {
            applyServerBalance(r.data.balance);
            go.textContent = "✓ Claimed!";
            setMsg(`Day ${r.data.streak} claimed! +₹${r.data.reward}`);
          } else {
            setMsg(r.data?.error || "Failed", true);
            go.disabled = false;
          }
        };
      }
    });
  }

  function openCashbackModal() {
    makeFeatModal("cxg-cb-modal", "💸 VIP Cashback", async (body, setMsg) => {
      const { data } = await apiFetch("/cashback");
      if (!data?.ok) { body.innerHTML = `<p style="color:#fda4af">${data?.error || "Login first."}</p>`; return; }
      body.innerHTML = `
        <div class="cxg-fgrid">
          <div class="cxg-fcard"><small>TODAY BETS</small><strong>₹${Number(data.today_bets).toFixed(2)}</strong></div>
          <div class="cxg-fcard"><small>TODAY WINS</small><strong>₹${Number(data.today_wins).toFixed(2)}</strong></div>
          <div class="cxg-fcard"><small>VIP RATE</small><strong>${data.cashback_pct}%</strong></div>
          <div class="cxg-fcard is-hi"><small>CLAIMABLE</small><strong>₹${Number(data.reward_amount).toFixed(2)}</strong></div>
        </div>
        <div style="text-align:center;margin-bottom:10px">
          <button type="button" class="cxg-fbtn" id="cxg-cb-go" ${data.claimed || data.reward_amount < 0.5 ? "disabled" : ""}>
            ${data.claimed ? "✓ Claimed Today" : (data.reward_amount < 0.5 ? "Play more to unlock (min ₹0.50)" : `Claim ₹${Number(data.reward_amount).toFixed(2)} Cashback`)}
          </button>
        </div>
        <div style="max-height:160px;overflow:auto">
          ${(data.history || []).map(h => `<div class="cxg-hrow"><div><b>${h.period_date}</b> <small style="color:#a79bc4">${h.cashback_pct}%</small></div><div class="pos">+₹${Number(h.reward_amount).toFixed(2)}</div></div>`).join("") || `<div style="text-align:center;color:#a79bc4;font-size:12px">No past cashback claims yet.</div>`}
        </div>`;
      const go = body.querySelector("#cxg-cb-go");
      if (go && !go.disabled) {
        go.onclick = async () => {
          go.disabled = true;
          const r = await apiFetch("/cashback/claim", { method: "POST" });
          if (r.data?.ok) {
            applyServerBalance(r.data.balance);
            go.textContent = "✓ Claimed!";
            setMsg(`Cashback ₹${r.data.amount} added to wallet!`);
          } else {
            setMsg(r.data?.error || "Failed", true);
            go.disabled = false;
          }
        };
      }
    });
  }

  window.getGalaxyReferralInfo = async () => {
    try {
      const { data } = await apiFetch("/refer");
      if (data?.ok && data.referral_code) {
        return {
          code: data.referral_code,
          link: `https://galexy.zutech.online/?ref=${encodeURIComponent(data.referral_code)}`,
          bonusReferrer: data.bonus_referrer,
          bonusReferee: data.bonus_referee,
        };
      }
    } catch {}
    return null;
  };

  function openReferModal() {
    makeFeatModal("cxg-ref-modal", "🤝 Refer & Earn", async (body, setMsg) => {
      const { data } = await apiFetch("/refer");
      if (!data?.ok) { body.innerHTML = `<p style="color:#fda4af">${data?.error || "Login first."}</p>`; return; }
      body.innerHTML = `
        <div class="cxg-fgrid">
          <div class="cxg-fcard"><small>TOTAL INVITES</small><strong>${data.total_invites}</strong></div>
          <div class="cxg-fcard is-hi"><small>TOTAL EARNED</small><strong>₹${Number(data.total_earned).toFixed(2)}</strong></div>
          <div class="cxg-fcard"><small>PER INVITE</small><strong>₹${data.bonus_referrer}</strong></div>
        </div>
        <div class="cxg-codebox">
          <div><small style="color:#a79bc4;display:block">YOUR REFERRAL CODE</small><code>${data.referral_code}</code></div>
          <button type="button" class="cxg-fbtn" id="cxg-ref-copy" style="margin:0">Copy</button>
        </div>
        <div class="cxg-codebox cxg-linkbox">
          <div style="min-width:0;flex:1">
            <small style="color:#a79bc4;display:block">YOUR DOWNLOAD & REFERRAL LINK (You +₹${data.bonus_referrer} · Friend +₹${data.bonus_referee})</small>
            <code class="cxg-ref-url" id="cxg-ref-url">https://galexy.zutech.online/?ref=${encodeURIComponent(data.referral_code)}</code>
          </div>
          <div style="display:flex;gap:6px;flex:none">
            <button type="button" class="cxg-fbtn" id="cxg-ref-link-copy" style="margin:0;padding:8px 10px">Copy Link</button>
            <button type="button" class="cxg-fbtn cxg-fbtn-wa" id="cxg-ref-share" style="margin:0;padding:8px 10px">Share</button>
          </div>
        </div>
        ${!data.already_referred ? `
        <div style="display:flex;gap:8px;margin:12px 0">
          <input id="cxg-ref-inp" class="cxg-finp" placeholder="Enter friend's referral code">
          <button type="button" class="cxg-fbtn" id="cxg-ref-apply" style="margin:0">Apply (+₹${data.bonus_referee})</button>
        </div>` : `<div style="text-align:center;color:#86efac;font-size:12px;margin:8px 0">✓ Referral code already applied on your account.</div>`}
        <div style="max-height:150px;overflow:auto;margin-top:8px">
          ${(data.invites || []).map(i => `<div class="cxg-hrow"><div><b>${i.display_name}</b> <small style="color:#a79bc4">${i.user_uid}</small></div><div class="pos">+₹${Number(i.referrer_bonus).toFixed(2)}</div></div>`).join("") || `<div style="text-align:center;color:#a79bc4;font-size:12px">Share your code to start earning!</div>`}
        </div>`;
      const refLink = `https://galexy.zutech.online/?ref=${encodeURIComponent(data.referral_code)}`;
      body.querySelector("#cxg-ref-copy").onclick = () => {
        navigator.clipboard?.writeText?.(data.referral_code).catch(() => {});
        setMsg("Referral code copied: " + data.referral_code);
      };
      body.querySelector("#cxg-ref-link-copy").onclick = () => {
        navigator.clipboard?.writeText?.(refLink).catch(() => {});
        setMsg("Referral link copied! Share karke friend ko download karwao (+₹" + data.bonus_referrer + ").");
      };
      body.querySelector("#cxg-ref-share").onclick = async () => {
        const msg = `Join Galaxy Club & get ₹${data.bonus_referee} instant bonus! My code: ${data.referral_code}\nDownload here: ${refLink}`;
        try {
          if (window.CodexDownloader && typeof window.CodexDownloader.shareTo === "function") {
            window.CodexDownloader.shareTo("share", msg, refLink);
            setMsg("Opening share menu...");
            return;
          }
          if (navigator.share) { await navigator.share({ title: "Galaxy Club", text: msg, url: refLink }); return; }
        } catch {}
        navigator.clipboard?.writeText?.(msg).catch(() => {});
        setMsg("Share text copied! WhatsApp/Telegram par bhej do.");
      };
      const appBtn = body.querySelector("#cxg-ref-apply");
      if (appBtn) {
        appBtn.onclick = async () => {
          const code = body.querySelector("#cxg-ref-inp").value.trim();
          if (!code) { setMsg("Enter a referral code", true); return; }
          appBtn.disabled = true;
          const r = await apiFetch("/refer/apply", { method: "POST", body: JSON.stringify({ code }) });
          if (r.data?.ok) {
            applyServerBalance(r.data.balance);
            setMsg(`Applied! You received ₹${r.data.reward} bonus!`);
            appBtn.textContent = "✓ Applied";
          } else {
            setMsg(r.data?.error || "Failed", true);
            appBtn.disabled = false;
          }
        };
      }
    });
  }

  function openMailModal() {
    makeFeatModal("cxg-mail-modal", "📬 Notices & Bonus Mail", async (body, setMsg) => {
      const { data } = await apiFetch("/announcements");
      if (!data?.ok) { body.innerHTML = `<p style="color:#fda4af">Could not load notices.</p>`; return; }
      const mails = data.mails || [];
      const tickers = data.tickers || [];
      body.innerHTML = `
        ${tickers.map(t => `<div class="cxg-fcard is-hi" style="text-align:left;margin-bottom:8px">
          <strong style="font-size:14px">📢 ${t.title}</strong><small style="font-size:12px;color:#f5f2ff">${t.message}</small>
        </div>`).join("")}
        ${mails.map(m => `<div class="cxg-hrow">
          <div><b>✉ ${m.title}</b><br><small style="color:#c4b5fd">${m.message}</small></div>
          <div style="text-align:right;flex:none">
            ${m.bonus_amount > 0 ? `<button type="button" class="cxg-fbtn" data-mclaim="${m.id}" ${m.claimed ? "disabled" : ""} style="margin:0">${m.claimed ? "✓ Claimed" : `Claim ₹${m.bonus_amount}`}</button>` : ""}
          </div>
        </div>`).join("") || `<div style="text-align:center;color:#a79bc4;padding:18px">No mails right now.</div>`}
      `;
      body.querySelectorAll("[data-mclaim]").forEach(btn => {
        btn.onclick = async () => {
          btn.disabled = true;
          const r = await apiFetch("/mail/claim", { method: "POST", body: JSON.stringify({ id: Number(btn.dataset.mclaim) }) });
          if (r.data?.ok) {
            applyServerBalance(r.data.balance);
            btn.textContent = "✓ Claimed";
            setMsg(`Mail bonus ₹${r.data.bonus} credited!`);
          } else {
            setMsg(r.data?.error || "Failed", true);
            btn.disabled = false;
          }
        };
      });
    });
  }

  // Intercept lobby feature buttons (capture phase) so they use live aaPanel server DB
  const bindFeature = (selector, handler) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      handler();
    }, true);
  };
  bindFeature("#footer-vip", openVipModal);
  bindFeature("#bonus", openVipModal);
  bindFeature("#rail-daily", openDailyModal);
  bindFeature("#rail-cashback", openCashbackModal);
  bindFeature("#footer-refer", openReferModal);
  bindFeature("#footer-email", openMailModal);

  // ---------- CodexPay (codexpay.zutech.online) Add Cash Integration ----------
  function openPaymentModal(orderId, amount, paymentLink, onPaid) {
    let pollTimer = null;
    makeFeatModal("cxg-pay-modal", `💳 Add Cash ₹${Number(amount).toFixed(2)}`, (body, setMsg, dlg) => {
      const stopPoll = () => { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } };
      dlg.addEventListener("close", stopPoll, { once: true });

      body.innerHTML = `
        <div class="cxg-fcard is-hi" style="margin-bottom:12px">
          <small>ORDER ID</small>
          <strong style="font-size:15px;letter-spacing:.6px">${orderId}</strong>
          <small style="display:block;margin-top:4px;color:#fff">Amount to Pay: <b style="color:#4ade80">₹${Number(amount).toFixed(2)}</b></small>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;align-items:center">
          <button type="button" class="cxg-fbtn" id="cxg-pay-open" style="width:100%;padding:12px;font-size:14px">📲 Pay Now (UPI / QR)</button>
          <button type="button" class="cxg-fbtn sec" id="cxg-pay-check" style="width:100%">↻ Check Payment Status</button>
        </div>
        <p style="font-size:12px;color:#93c5fd;text-align:center;margin:10px 0 0">Payment complete hote hi aapka balance automatically update ho jayega.</p>
      `;

      const openLink = () => {
        if (window.CodexDownloader && typeof window.CodexDownloader.openPayment === "function") {
          window.CodexDownloader.openPayment(paymentLink, String(orderId || ""));
        } else if (window.CodexDownloader && typeof window.CodexDownloader.openExternal === "function") {
          window.CodexDownloader.openExternal(paymentLink);
        } else {
          window.open(paymentLink, "_blank", "noopener") || (location.href = paymentLink);
        }
      };

      const checkNow = async (silent = false) => {
        if (!silent) setMsg("Checking payment status…");
        try {
          const { data } = await apiFetch("/wallet/deposit-status?order_id=" + encodeURIComponent(orderId));
          const st = String(data?.status || "").toLowerCase();
          if (data?.ok) {
            if (st === "paid" || st === "completed" || st === "success") {
              stopPoll();
              if (typeof data.balance === "number") applyServerBalance(Number(data.balance));
              const paidAmt = Number(data.amount ?? data.result?.amount ?? amount);
              const utr = data.utr || data.result?.utr || "";
              setMsg(`✓ Payment Success! ₹${paidAmt.toFixed(2)} added${utr && utr !== "OK" ? " (UTR: " + utr + ")" : ""}`);
              body.innerHTML = `
                <div class="cxg-fcard is-done" style="text-align:center;margin-bottom:12px">
                  <div style="font-size:38px;line-height:1;margin-bottom:6px">✅</div>
                  <strong style="font-size:17px;color:#4ade80">Payment Successful!</strong>
                  <small style="display:block;margin-top:6px;color:#fff">₹${paidAmt.toFixed(2)} added to your Galaxy Club wallet.</small>
                  ${utr && utr !== "OK" ? `<small style="display:block;margin-top:3px;color:#93c5fd">UTR: ${utr}</small>` : ""}
                </div>
                <button type="button" class="cxg-fbtn" id="cxg-pay-ok" style="width:100%;padding:12px;font-size:15px">OK</button>
              `;
              body.querySelector("#cxg-pay-ok").onclick = () => { dlg.close(); dlg.remove(); };
              onPaid?.(data);
            } else if (st === "failed" || st === "cancelled" || st === "expired" || st === "error") {
              stopPoll();
              setMsg("Payment failed or cancelled. Please try again.", true);
            } else if (!silent) {
              setMsg("Payment pending… Please complete UPI payment.");
            }
          }
        } catch {}
      };

      body.querySelector("#cxg-pay-open").onclick = openLink;
      body.querySelector("#cxg-pay-check").onclick = () => checkNow(false);

      // Auto-open payment link and poll every 4 seconds
      openLink();
      pollTimer = setInterval(() => checkNow(true), 4000);
    });
  }

  function startRealDeposit(amount, method = "UPI-CodexPay") {
    makeFeatModal("cxg-pay-init", "💳 Connecting CodexPay…", async (body, setMsg, dlg) => {
      try {
        const { data } = await apiFetch("/wallet/create-deposit", {
          method: "POST",
          body: JSON.stringify({ amount, method, gateway: "codexpay" }),
        });
        if (!data?.ok) {
          body.innerHTML = `<div class="cxg-fcard"><strong style="color:#fda4af">Gateway Error</strong><small>${data?.error || data?.message || "Could not create payment order"}</small></div>`;
          return;
        }
        const orderId = data.order_id || data.result?.orderId || "";
        const payLink = data.payment_link || data.payment_url || data.result?.payment_url || "";
        if (data.status === "paid" && typeof data.balance === "number") {
          applyServerBalance(data.balance);
          body.innerHTML = `<div class="cxg-fcard is-done"><strong>✓ ₹${amount} Added!</strong><small>Order: ${orderId}</small></div>`;
          return;
        }
        if (!payLink) {
          body.innerHTML = `<div class="cxg-fcard"><strong style="color:#fda4af">Gateway Error</strong><small>Payment URL missing from server response.</small></div>`;
          return;
        }
        dlg.close();
        dlg.remove();
        openPaymentModal(orderId, data.amount ?? amount, payLink);
      } catch (e) {
        body.innerHTML = `<div class="cxg-fcard"><strong style="color:#fda4af">Network Error</strong><small>${e.message || e}</small></div>`;
      }
    });
  }

  function escHtmlDep(s) {
    return String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function openManualUpiModal(amount, manualCfg) {
    const upiId = String(manualCfg?.upi_id || "").trim();
    const payee = String(manualCfg?.payee_name || "Galaxy Club").trim();
    const note = String(manualCfg?.note || "Pay via any UPI app and enter your 12-digit UTR number.").trim();
    const upiUri = upiId
      ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payee)}&am=${encodeURIComponent(String(amount))}&cu=INR&tn=${encodeURIComponent("GalaxyClub Deposit")}`
      : "";
    const qrSrc = String(manualCfg?.qr_url || "").trim()
      || (upiUri ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(upiUri)}` : "");

    makeFeatModal("cxg-manual-upi", "📲 Manual UPI / QR Deposit", (body, setMsg, dlg) => {
      body.innerHTML = `
        <div class="cxg-fcard" style="text-align:center;margin-bottom:10px">
          <strong style="font-size:20px;color:#4ade80">Pay ₹${Number(amount).toFixed(2).replace(/\.00$/, "")}</strong>
          ${qrSrc ? `<div style="margin:10px auto 8px;display:inline-block;background:#fff;padding:6px;border-radius:10px"><img src="${escHtmlDep(qrSrc)}" alt="UPI QR" style="width:180px;height:180px;display:block;object-fit:contain"></div>` : ""}
          ${upiId ? `<div style="display:flex;align-items:center;justify-content:center;gap:6px;margin-top:4px;flex-wrap:wrap"><code style="font-size:13px;color:#fde68a;background:rgba(0,0,0,.35);padding:4px 8px;border-radius:6px">${escHtmlDep(upiId)}</code><button type="button" class="cxg-fbtn" id="cxg-mupi-copy" style="padding:5px 10px;font-size:12px">Copy UPI</button></div>` : ""}
          <small style="display:block;margin-top:8px;color:#cbd5e1">${escHtmlDep(note)}</small>
          ${upiUri ? `<a id="cxg-mupi-open" href="${escHtmlDep(upiUri)}" class="cxg-fbtn" style="display:inline-block;margin-top:10px;text-decoration:none;background:linear-gradient(135deg,#0ea5e9,#2563eb);padding:9px 16px;font-size:13px">🚀 Open UPI App</a>` : ""}
        </div>
        <div class="cxg-fcard" style="margin-bottom:10px">
          <label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;font-weight:700">Enter 12-Digit UTR / Reference Number</label>
          <input id="cxg-mupi-utr" type="text" inputmode="text" maxlength="32" placeholder="e.g. 436512345678" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:1px solid rgba(148,163,184,.4);background:rgba(15,23,42,.85);color:#fff;font-size:14px;margin-bottom:10px">
          <button type="button" class="cxg-fbtn" id="cxg-mupi-submit" style="width:100%;padding:11px;font-size:14px;background:linear-gradient(135deg,#22c55e,#16a34a)">✓ Submit Payment Proof</button>
        </div>
        <div id="cxg-mupi-msg" style="font-size:12.5px;text-align:center;color:#fde68a;min-height:18px"></div>
      `;
      const copyBtn = body.querySelector("#cxg-mupi-copy");
      if (copyBtn) copyBtn.onclick = () => {
        try { navigator.clipboard?.writeText(upiId); } catch {}
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => { copyBtn.textContent = "Copy UPI"; }, 1800);
      };
      const submitBtn = body.querySelector("#cxg-mupi-submit");
      const msgEl = body.querySelector("#cxg-mupi-msg");
      submitBtn.onclick = async () => {
        const utr = String(body.querySelector("#cxg-mupi-utr").value || "").replace(/[^A-Za-z0-9]/g, "");
        if (utr.length < 6) {
          msgEl.style.color = "#fda4af";
          msgEl.textContent = "Please enter a valid UTR / Reference Number (min 6 chars).";
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting…";
        try {
          const { data } = await apiFetch("/wallet/manual-upi-submit", {
            method: "POST",
            body: JSON.stringify({ amount, utr }),
          });
          if (!data?.ok) {
            msgEl.style.color = "#fda4af";
            msgEl.textContent = data?.error || "Submission failed.";
            submitBtn.disabled = false;
            submitBtn.textContent = "✓ Submit Payment Proof";
            return;
          }
          body.innerHTML = `
            <div class="cxg-fcard is-done" style="text-align:center;margin-bottom:12px">
              <div style="font-size:36px;line-height:1;margin-bottom:6px">⏳</div>
              <strong style="font-size:17px;color:#4ade80">UTR Submitted!</strong>
              <small style="display:block;margin-top:6px;color:#fff">₹${Number(amount).toFixed(2).replace(/\.00$/, "")} deposit pending admin verification.</small>
              <small style="display:block;margin-top:4px;color:#93c5fd">Order: ${escHtmlDep(data.order_id)} · UTR: ${escHtmlDep(data.utr)}</small>
            </div>
            <button type="button" class="cxg-fbtn" id="cxg-mupi-done" style="width:100%;padding:11px">OK</button>
          `;
          body.querySelector("#cxg-mupi-done").onclick = () => { dlg.close(); dlg.remove(); };
        } catch (e) {
          msgEl.style.color = "#fda4af";
          msgEl.textContent = e?.message || "Network error.";
          submitBtn.disabled = false;
          submitBtn.textContent = "✓ Submit Payment Proof";
        }
      };
    });
  }

  // Wrap openAddCashScreen so it dynamically syncs Admin Panel deposit/UPI config & routes Manual-UPI vs CodexPay
  const origOpenAddCash = typeof window.openAddCashScreen === "function" ? window.openAddCashScreen : null;
  if (origOpenAddCash) {
    let lastDepCfgSig = "";
    window.openAddCashScreen = function () {
      const savedArgs = Array.prototype.slice.call(arguments);
      const r = origOpenAddCash.apply(this, savedArgs);
      try { lastDepCfgSig = JSON.stringify(window.__cxgDepositCfg || null); } catch {}
      // Background live sync so edits made in Admin Panel appear instantly without APK rebuild
      if (typeof window.refreshDepositConfig === "function") {
        window.refreshDepositConfig().then(fresh => {
          if (!fresh) return;
          const sig = JSON.stringify(fresh);
          const hub = document.getElementById("hub-screen");
          if (sig !== lastDepCfgSig && hub && !hub.hidden && hub.querySelector(".sheet-cta")) {
            lastDepCfgSig = sig;
            window.openAddCashScreen.apply(this, savedArgs);
          }
        }).catch(() => {});
      }
      setTimeout(() => {
        const cta = document.querySelector("#hub-screen .sheet-cta");
        if (!cta || cta.dataset.codexpayBound) return;
        cta.dataset.codexpayBound = "1";
        cta.addEventListener("click", ev => {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          const m = /([0-9]+(?:\.[0-9]+)?)/.exec(cta.textContent || "");
          const amt = m ? parseFloat(m[1]) : 100;
          const activeChip = document.querySelector("#hub-screen .sheet-card:nth-of-type(3) .amount-chip.active");
          const activeMethod = activeChip?.dataset?.depMethod || activeChip?.querySelector("span")?.textContent || "UPI-CodexPay";
          const stEl = document.querySelector("#hub-screen .hub-status");
          if (!getToken()) {
            setTimeout(() => { if (stEl) stEl.textContent = "Please login first to add cash."; }, 0);
            return;
          }
          const dCfg = window.__cxgDepositCfg || null;
          const minDep = Number(dCfg?.min_deposit || 1);
          const maxDep = Number(dCfg?.max_deposit || 1000000);
          if (amt < minDep || amt > maxDep) {
            if (stEl) stEl.textContent = `Deposit amount must be between ₹${minDep} and ₹${maxDep}.`;
            return;
          }
          if (activeMethod.toLowerCase().includes("manual") && dCfg?.manual_upi?.enabled) {
            openManualUpiModal(amt, dCfg.manual_upi);
            return;
          }
          if (dCfg?.gateway && dCfg.gateway.enabled === false) {
            if (stEl) stEl.textContent = "Online payment gateway is currently disabled. Please use Manual-UPI.";
            return;
          }
          startRealDeposit(amt, activeMethod);
        }, true);
      }, 30);
      return r;
    };
  }

  // Called natively by MainActivity.onActivityResult / onNewIntent when returning from PaymentActivity
  window.onPaymentAppReturn = async function (orderId) {
    if (!orderId || !getToken()) return;
    // Close any previous payment modal cleanly so we show fresh verified result right inside app
    document.querySelectorAll("#cxg-pay-modal, #cxg-pay-init, #cxg-pay-done").forEach(m => { try { m.close(); m.remove(); } catch {} });
    try {
      const { data } = await apiFetch("/wallet/deposit-status?order_id=" + encodeURIComponent(orderId));
      const st = String(data?.status || "").toLowerCase();
      if (data?.ok && typeof data.balance === "number") applyServerBalance(Number(data.balance));
      const amt = Number(data?.amount || 0);
      const utr = data?.utr && data.utr !== "OK" ? data.utr : "";
      if (data?.ok && st === "paid") {
        makeFeatModal("cxg-pay-done", "💳 Payment Status", (body, setMsg, dlg) => {
          body.innerHTML = `
            <div class="cxg-fcard is-done" style="text-align:center;margin-bottom:12px">
              <div style="font-size:40px;line-height:1;margin-bottom:6px">✅</div>
              <strong style="font-size:18px;color:#4ade80">Payment Successful!</strong>
              <small style="display:block;margin-top:6px;color:#fff">₹${amt.toFixed(2).replace(/\.00$/, "")} added to your Galaxy Club wallet.</small>
              ${utr ? `<small style="display:block;margin-top:3px;color:#93c5fd">UTR: ${utr}</small>` : ""}
            </div>
            <button type="button" class="cxg-fbtn" id="cxg-pay-ok-done" style="width:100%;padding:12px;font-size:15px">OK</button>
          `;
          body.querySelector("#cxg-pay-ok-done").onclick = () => { dlg.close(); dlg.remove(); };
        });
      } else if (data?.ok && st === "failed") {
        makeFeatModal("cxg-pay-done", "💳 Payment Status", (body, setMsg, dlg) => {
          body.innerHTML = `
            <div class="cxg-fcard" style="text-align:center;margin-bottom:12px;border-color:#f87171">
              <div style="font-size:38px;line-height:1;margin-bottom:6px">❌</div>
              <strong style="font-size:17px;color:#fca5a5">Payment Failed</strong>
              <small style="display:block;margin-top:6px;color:#cbd5e1">Order ${orderId} complete nahi hua.</small>
            </div>
            <button type="button" class="cxg-fbtn" id="cxg-pay-ok-done" style="width:100%;padding:12px;font-size:15px">OK</button>
          `;
          body.querySelector("#cxg-pay-ok-done").onclick = () => { dlg.close(); dlg.remove(); };
        });
      } else {
        makeFeatModal("cxg-pay-done", "💳 Payment Status", (body, setMsg, dlg) => {
          body.innerHTML = `
            <div class="cxg-fcard is-hi" style="text-align:center;margin-bottom:12px">
              <div style="font-size:36px;line-height:1;margin-bottom:6px">⏳</div>
              <strong style="font-size:17px;color:#fde047">Payment Pending</strong>
              <small style="display:block;margin-top:6px;color:#e2e8f0">Abhi payment confirm nahi hua hai. Pay karne ke baad balance automatically update hoga.</small>
              <small style="display:block;margin-top:4px;color:#93c5fd">Order: ${orderId}</small>
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="cxg-fbtn sec" id="cxg-pay-recheck" style="flex:1;padding:11px">↻ Check</button>
              <button type="button" class="cxg-fbtn" id="cxg-pay-ok-done" style="flex:1;padding:11px">OK</button>
            </div>
          `;
          body.querySelector("#cxg-pay-ok-done").onclick = () => { dlg.close(); dlg.remove(); };
          body.querySelector("#cxg-pay-recheck").onclick = () => window.onPaymentAppReturn(orderId);
        });
      }
    } catch {}
  };

  // Auto-check deposit status when returning from payment gateway in web browser
  try {
    const qs = new URLSearchParams(location.search);
    if (qs.get("deposit") === "return" && (qs.get("orderid") || qs.get("order_id"))) {
      const oid = qs.get("orderid") || qs.get("order_id");
      setTimeout(async () => {
        if (!getToken()) return;
        const { data } = await apiFetch("/wallet/deposit-status?order_id=" + encodeURIComponent(oid));
        const st = String(data?.status || data?.result?.status || data?.result?.txnStatus || "").toLowerCase();
        if (data?.ok && (st === "paid" || st === "completed" || st === "success") && typeof data.balance === "number") {
          applyServerBalance(Number(data.balance));
        }
      }, 2200);
    }
  } catch {}

  // ---------- Live Server Deposit History (Success / Pending / Failed) ----------
  function formatDepDate(raw) {
    if (!raw) return "";
    const iso = String(raw).replace(" ", "T");
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(raw);
    return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
  }

  function normDepStatus(s) {
    const k = String(s || "pending").toLowerCase();
    if (k === "paid" || k === "completed" || k === "success") return { cls: "paid", label: "✓ Success" };
    if (k === "failed" || k === "cancelled" || k === "expired" || k === "error") return { cls: "failed", label: "✕ Failed" };
    return { cls: "pending", label: "⏳ Pending" };
  }

  const origOpenDepositHistory = typeof window.openDepositHistoryScreen === "function" ? window.openDepositHistoryScreen : null;
  if (origOpenDepositHistory) {
    window.openDepositHistoryScreen = function (backFn, portrait = true) {
      origOpenDepositHistory.call(this, backFn, portrait);
      const body = document.querySelector("#hub-screen .hub-body");
      if (!body) return;

      // Remove placeholder "No deposit records yet." card while loading live data
      const clearOldCards = () => {
        body.querySelectorAll(".sheet-card, .history-row, .dep-summary, .dep-loading, .dep-empty").forEach(n => n.remove());
      };

      const renderDeposits = (rows) => {
        clearOldCards();
        if (!rows || !rows.length) {
          const empty = document.createElement("div");
          empty.className = "sheet-card dep-empty";
          empty.textContent = "No deposit records yet.";
          body.append(empty);
          return;
        }
        let paidCnt = 0, pendCnt = 0, failCnt = 0;
        for (const r of rows) {
          const ns = normDepStatus(r.status);
          if (ns.cls === "paid") paidCnt++;
          else if (ns.cls === "failed") failCnt++;
          else pendCnt++;
        }
        const sumBar = document.createElement("div");
        sumBar.className = "dep-summary";
        sumBar.innerHTML = `
          <span class="dep-pill total">Total: <b>${rows.length}</b></span>
          <span class="dep-pill paid">Success: <b>${paidCnt}</b></span>
          <span class="dep-pill pending">Pending: <b>${pendCnt}</b></span>
          ${failCnt ? `<span class="dep-pill failed">Failed: <b>${failCnt}</b></span>` : ""}
        `;
        body.append(sumBar);

        for (const item of rows) {
          const ns = normDepStatus(item.status);
          const amt = Number(item.amount || 0);
          const oid = String(item.order_id || item.id || "");
          const method = String(item.method || "UPI");
          const dt = formatDepDate(item.created_at || item.date);
          const utr = String(item.utr || "");

          const card = document.createElement("div");
          card.className = `history-row dep-card is-${ns.cls}`;
          card.innerHTML = `
            <div class="dep-top">
              <div class="dep-amt">₹${amt.toFixed(2).replace(/\.00$/, "")}</div>
              <span class="dep-badge is-${ns.cls}">${ns.label}</span>
            </div>
            <div class="dep-meta">
              <span>${dt || "—"}</span>
              <span class="dep-method">${method}</span>
            </div>
            <div class="dep-sub">
              <span>Order: <b>${oid}</b></span>
              ${utr && utr !== "OK" ? `<span>UTR: <b>${utr}</b></span>` : ""}
            </div>
          `;
          if (ns.cls === "pending" && oid && getToken()) {
            const chkBtn = document.createElement("button");
            chkBtn.type = "button";
            chkBtn.className = "dep-check-btn";
            chkBtn.textContent = "↻ Check Status";
            chkBtn.onclick = async () => {
              chkBtn.disabled = true;
              chkBtn.textContent = "Checking…";
              try {
                const { data } = await apiFetch("/wallet/deposit-status?order_id=" + encodeURIComponent(oid));
                if (data?.ok) {
                  if (typeof data.balance === "number") applyServerBalance(Number(data.balance));
                  const refreshed = await apiFetch("/wallet/deposits?limit=50");
                  if (refreshed?.data?.ok) {
                    if (typeof refreshed.data.balance === "number") applyServerBalance(Number(refreshed.data.balance));
                    renderDeposits(refreshed.data.deposits || []);
                    return;
                  }
                }
              } catch {}
              chkBtn.disabled = false;
              chkBtn.textContent = "↻ Check Status";
            };
            card.append(chkBtn);
          }
          body.append(card);
        }
      };

      if (!getToken()) {
        renderDeposits(Array.isArray(wallet?.depositHistory) ? wallet.depositHistory : []);
        return;
      }

      clearOldCards();
      const loader = document.createElement("div");
      loader.className = "sheet-card dep-loading";
      loader.textContent = "Loading deposit history…";
      body.append(loader);

      apiFetch("/wallet/deposits?limit=50").then(({ data }) => {
        if (data?.ok && Array.isArray(data.deposits)) {
          if (typeof data.balance === "number") applyServerBalance(Number(data.balance));
          renderDeposits(data.deposits);
        } else {
          renderDeposits(Array.isArray(wallet?.depositHistory) ? wallet.depositHistory : []);
        }
      }).catch(() => {
        renderDeposits(Array.isArray(wallet?.depositHistory) ? wallet.depositHistory : []);
      });
    };
  }

  async function fetchNextOutcome(slug, consume = true, betAmount = 0) {
    let timer = null;
    try {
      const amt = Math.max(0, Number(betAmount) || 0);
      const qs = `game_slug=${encodeURIComponent(slug)}${consume ? "&consume=1" : ""}${amt > 0 ? `&bet_amount=${encodeURIComponent(amt)}` : ""}&t=${Date.now()}`;
      const ctrl = typeof AbortController === "function" ? new AbortController() : null;
      if (ctrl) timer = setTimeout(() => { try { ctrl.abort(); } catch {} }, 2000);
      const { data } = await apiFetch("/game/outcome?" + qs, ctrl ? { signal: ctrl.signal } : {});
      if (data && data.ok) return data;
    } catch {} finally {
      if (timer) clearTimeout(timer);
    }
    return null;
  }

  async function refreshServerBalance() {
    if (!getToken()) return;
    try {
      const { data } = await apiFetch("/wallet/deposits?limit=1");
      if (data && data.ok && typeof data.balance === "number") {
        applyServerBalance(Number(data.balance));
      }
    } catch {}
  }

  // Refresh balance automatically when app resumes or while in lobby (picks up Admin pencil edits live!)
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshServerBalance(); });
  window.addEventListener("focus", () => refreshServerBalance());
  setInterval(() => {
    const lobby = document.querySelector("main.club-lobby");
    if (!document.hidden && lobby && !lobby.hidden) refreshServerBalance();
  }, 8000);

  // ---------- OTP + Password + Forgot Password Login Flow (controlled live by Admin Panel) ----------
  let liveOtpEnabled = false;
  let otpState = { mobile: "", mode: "register", password: "", resendTimer: null, resendLeft: 0 };

  let livePopupFlags = { superCashback: true, luckySpin: true, firstDeposit: false };

  window.refreshDepositConfig = async function () {
    try {
      const { data } = await apiFetch("/config?t=" + Date.now());
      if (data && data.ok && data.deposit) {
        window.__cxgDepositCfg = data.deposit;
        return data.deposit;
      }
    } catch {}
    return window.__cxgDepositCfg || null;
  };

  async function refreshOtpConfig() {
    try {
      const { data } = await apiFetch("/config?t=" + Date.now());
      if (data && data.ok) {
        liveOtpEnabled = Boolean(data.otp_enabled);
        if (data.deposit) window.__cxgDepositCfg = data.deposit;
        if (typeof data.popup_super_cashback === "boolean") livePopupFlags.superCashback = data.popup_super_cashback;
        if (typeof data.popup_lucky_spin === "boolean") livePopupFlags.luckySpin = data.popup_lucky_spin;
        if (typeof data.popup_first_deposit === "boolean") livePopupFlags.firstDeposit = data.popup_first_deposit;
        const tag = document.getElementById("login-bonus-tag");
        if (tag && Number(data.signup_bonus) > 0) tag.textContent = "Get ₹" + Number(data.signup_bonus).toFixed(0);
      }
    } catch {}
    return liveOtpEnabled;
  }
  // Preload deposit config early on boot
  setTimeout(() => { window.refreshDepositConfig?.(); }, 400);

  window.showConfiguredLoginPopups = async function () {
    await refreshOtpConfig();
    if (typeof hubScreen !== "undefined" && !hubScreen.hidden) return;
    const queue = [];
    if (livePopupFlags.superCashback) queue.push(() => new Promise(res => window.openSuperCashbackPopup(res)));
    if (livePopupFlags.luckySpin) queue.push(() => window.openLuckySpinPopup());
    if (!queue.length && livePopupFlags.firstDeposit && typeof openFirstDepositModal === "function") {
      openFirstDepositModal();
      return;
    }
    for (const step of queue) {
      await step();
    }
  };

  function setLoginView(which) {
    const views = {
      select: document.getElementById("account-select-view"),
      other: document.getElementById("account-other-view"),
      pw: document.getElementById("account-pw-view"),
      otp: document.getElementById("account-otp-view"),
    };
    Object.entries(views).forEach(([k, n]) => { if (n) n.hidden = k !== which; });
    const st = document.getElementById("account-status");
    if (st) st.textContent = "";
  }

  function setLoginStatus(msg) {
    const st = document.getElementById("account-status");
    if (st) st.textContent = msg || "";
  }

  function stopOtpTimer() {
    if (otpState.resendTimer) { clearInterval(otpState.resendTimer); otpState.resendTimer = null; }
  }

  function startOtpTimer(sec = 60) {
    stopOtpTimer();
    otpState.resendLeft = sec;
    const lbl = document.getElementById("otp-resend-label");
    const secEl = document.getElementById("otp-resend-sec");
    const btn = document.getElementById("otp-resend-btn");
    if (lbl) lbl.hidden = false;
    if (btn) btn.hidden = true;
    if (secEl) secEl.textContent = `(${otpState.resendLeft}s)`;
    otpState.resendTimer = setInterval(() => {
      otpState.resendLeft--;
      if (otpState.resendLeft <= 0) {
        stopOtpTimer();
        if (lbl) lbl.hidden = true;
        if (btn) btn.hidden = false;
      } else if (secEl) {
        secEl.textContent = `(${otpState.resendLeft}s)`;
      }
    }, 1000);
  }

  function finishServerAuthLogin(data, mobile10) {
    if (!data?.ok || !data.token) return;
    stopOtpTimer();
    setToken(data.token);
    const key = data.account_key || ("phone-" + mobile10);
    const last4 = mobile10.slice(-4);
    try {
      if (typeof savedPhones === "object") {
        savedPhones[key] = last4;
        localStorage.setItem("codexmaster-phone-profiles", JSON.stringify(savedPhones));
      }
      const meta = JSON.parse(localStorage.getItem("codexmaster-account-meta") || "{}");
      meta[key] = { ...(meta[key] || {}), display: mobile10, iso: new Date().toISOString() };
      localStorage.setItem("codexmaster-account-meta", JSON.stringify(meta));
    } catch {}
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
      updateVipChip(data.user?.vip_level ?? 0);
      renderProfile?.();
      renderPoints?.();
    } finally {
      suppressSync = false;
    }
    if (origEnterLobby) origEnterLobby(key);
    loadGamesCatalog();
    setTimeout(() => { refreshTileBadges(); loadTicker(); }, 180);
  }

  function openPasswordView(mobile10, hasPassword) {
    otpState.mobile = mobile10;
    otpState.mode = hasPassword ? "login" : "register";
    const head = document.getElementById("pw-view-heading");
    const mob = document.getElementById("pw-mobile-display");
    const inp = document.getElementById("pw-input");
    const sub = document.getElementById("pw-submit-btn");
    const fg = document.getElementById("pw-forgot-btn");
    if (mob) mob.textContent = mobile10;
    if (head) head.textContent = hasPassword ? "Enter Password" : "Create Password";
    if (inp) {
      inp.value = "";
      inp.type = "password";
      inp.placeholder = hasPassword ? "Enter your password" : "Create password (min 4 chars)";
      inp.autocomplete = hasPassword ? "current-password" : "new-password";
    }
    if (sub) sub.textContent = hasPassword ? "Login" : "Send OTP";
    if (fg) fg.hidden = !hasPassword;
    setLoginView("pw");
    inp?.focus();
  }

  function openOtpView(mobile10, mode) {
    otpState.mobile = mobile10;
    otpState.mode = mode; // 'register' | 'reset'
    const mob = document.getElementById("otp-mobile-display");
    const inp = document.getElementById("otp-input");
    const npwWrap = document.getElementById("otp-newpw-wrap");
    const npwInp = document.getElementById("otp-newpw-input");
    if (mob) mob.textContent = mobile10;
    if (inp) inp.value = "";
    if (npwWrap) npwWrap.hidden = mode !== "reset";
    if (npwInp) npwInp.value = "";
    setLoginView("otp");
    startOtpTimer(60);
    inp?.focus();
  }

  async function requestOtpSend(mobile10, purpose) {
    setLoginStatus("Sending OTP…");
    try {
      const { data } = await apiFetch("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ mobile: mobile10, purpose }),
      });
      if (!data?.ok) {
        setLoginStatus(data?.error || "Could not send OTP.");
        return false;
      }
      openOtpView(mobile10, purpose);
      setLoginStatus("OTP sent to " + mobile10);
      return true;
    } catch {
      setLoginStatus("Network error while sending OTP.");
      return false;
    }
  }

  const mobFormEl = document.getElementById("mobile-form");
  if (mobFormEl) {
    mobFormEl.addEventListener("submit", async ev => {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      const raw = (document.getElementById("mobile-number")?.value || "").trim().replace(/\D/g, "");
      const mob10 = /^(?:91)?([6-9]\d{9})$/.exec(raw)?.[1];
      if (!mob10) { setLoginStatus("Enter a valid 10-digit Indian mobile number."); return; }

      setLoginStatus("Checking…");
      const otpOn = await refreshOtpConfig();
      if (!otpOn) {
        setLoginStatus("");
        // Fallback to classic mobile-only login (exact original behavior)
        try {
          let salt = stored("codexmaster-phone-salt", null);
          if (!salt) {
            salt = [...crypto.getRandomValues(new Uint8Array(16))].join(".");
            store("codexmaster-phone-salt", salt);
          }
          const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + mob10));
          const key = "phone-" + [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
          const last4 = mob10.slice(-4);
          if (typeof savedPhones === "object") {
            savedPhones[key] = last4;
            store("codexmaster-phone-profiles", savedPhones);
          }
          const meta = JSON.parse(localStorage.getItem("codexmaster-account-meta") || "{}");
          meta[key] = { ...(meta[key] || {}), display: mob10, iso: new Date().toISOString() };
          localStorage.setItem("codexmaster-account-meta", JSON.stringify(meta));
          window.enterLobby?.(key);
        } catch {
          setLoginStatus("Could not save profile on this device. Try Guest.");
        }
        return;
      }

      try {
        const { data } = await apiFetch("/auth/check-mobile", { method: "POST", body: JSON.stringify({ mobile: mob10 }) });
        if (!data?.ok) { setLoginStatus(data?.error || "Could not verify mobile."); return; }
        if (data.banned) { setLoginStatus("Account suspended by admin."); return; }
        openPasswordView(mob10, Boolean(data.has_password));
      } catch {
        setLoginStatus("Network error. Please try again.");
      }
    }, true);
  }

  // Also enforce Password/OTP on Select Account green Login button when OTP is enabled
  const selLoginBtn = document.getElementById("account-login");
  if (selLoginBtn) {
    selLoginBtn.addEventListener("click", async ev => {
      const picked = document.getElementById("account-saved")?.value || "guest";
      if (picked === "guest") return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      const otpOn = await refreshOtpConfig();
      if (!otpOn) {
        window.enterLobby?.(picked);
        return;
      }
      let mob10 = "";
      try {
        const meta = JSON.parse(localStorage.getItem("codexmaster-account-meta") || "{}");
        const disp = String(meta[picked]?.display || "").replace(/\D/g, "");
        if (/^[6-9]\d{9}$/.test(disp)) mob10 = disp;
      } catch {}
      if (!mob10) {
        setLoginView("other");
        setLoginStatus("OTP enabled hai — kripya poora 10-digit number daalein.");
        return;
      }
      try {
        const { data } = await apiFetch("/auth/check-mobile", { method: "POST", body: JSON.stringify({ mobile: mob10 }) });
        if (data?.ok) openPasswordView(mob10, Boolean(data.has_password));
        else setLoginStatus(data?.error || "Check failed");
      } catch { setLoginStatus("Network error."); }
    }, true);
  }

  document.getElementById("pw-toggle")?.addEventListener("click", () => {
    const inp = document.getElementById("pw-input");
    if (inp) inp.type = inp.type === "password" ? "text" : "password";
  });
  document.getElementById("pw-back-btn")?.addEventListener("click", () => { stopOtpTimer(); setLoginView("other"); });
  document.getElementById("otp-back-btn")?.addEventListener("click", () => { stopOtpTimer(); setLoginView("other"); });

  document.getElementById("pw-form")?.addEventListener("submit", async ev => {
    ev.preventDefault();
    const pw = (document.getElementById("pw-input")?.value || "");
    const btn = document.getElementById("pw-submit-btn");
    if (pw.length < 4) { setLoginStatus("Password kam se kam 4 characters ka hona chahiye."); return; }
    if (btn) btn.disabled = true;
    try {
      if (otpState.mode === "register") {
        otpState.password = pw;
        await requestOtpSend(otpState.mobile, "register");
      } else {
        setLoginStatus("Logging in…");
        const { data } = await apiFetch("/auth/password-login", {
          method: "POST",
          body: JSON.stringify({ mobile: otpState.mobile, password: pw, device_id: getDeviceId() }),
        });
        if (data?.ok) {
          finishServerAuthLogin(data, otpState.mobile);
        } else if (data?.code === "NEED_OTP" || data?.code === "NOT_FOUND") {
          otpState.password = pw;
          setLoginStatus(data.error);
          openPasswordView(otpState.mobile, false);
        } else {
          setLoginStatus(data?.error || "Incorrect password.");
        }
      }
    } catch {
      setLoginStatus("Network error. Please try again.");
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById("pw-forgot-btn")?.addEventListener("click", async () => {
    if (!otpState.mobile) return;
    await requestOtpSend(otpState.mobile, "reset");
  });

  document.getElementById("otp-resend-btn")?.addEventListener("click", async () => {
    if (!otpState.mobile) return;
    await requestOtpSend(otpState.mobile, otpState.mode === "reset" ? "reset" : "register");
  });

  document.getElementById("otp-form")?.addEventListener("submit", async ev => {
    ev.preventDefault();
    const otp = (document.getElementById("otp-input")?.value || "").replace(/\D/g, "");
    if (otp.length < 4) { setLoginStatus("Valid OTP enter karein."); return; }
    const btn = document.getElementById("otp-verify-btn");
    if (btn) btn.disabled = true;
    try {
      if (otpState.mode === "reset") {
        const newPw = document.getElementById("otp-newpw-input")?.value || "";
        if (newPw.length < 4) { setLoginStatus("Naya password kam se kam 4 characters ka daalein."); return; }
        setLoginStatus("Resetting password…");
        const { data } = await apiFetch("/auth/otp/reset-password", {
          method: "POST",
          body: JSON.stringify({ mobile: otpState.mobile, otp, new_password: newPw, device_id: getDeviceId() }),
        });
        if (data?.ok) finishServerAuthLogin(data, otpState.mobile);
        else setLoginStatus(data?.error || "OTP verification failed.");
      } else {
        setLoginStatus("Verifying OTP…");
        const { data } = await apiFetch("/auth/otp/verify-register", {
          method: "POST",
          body: JSON.stringify({ mobile: otpState.mobile, otp, password: otpState.password, device_id: getDeviceId() }),
        });
        if (data?.ok) finishServerAuthLogin(data, otpState.mobile);
        else setLoginStatus(data?.error || "Invalid OTP.");
      }
    } catch {
      setLoginStatus("Network error.");
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // ---------- Post-Login Popup 1: 3D SUPER CASH BACK ----------
  window.openSuperCashbackPopup = function (onCloseNext) {
    document.querySelectorAll(".cxg-scb-dlg, .cxg-ls-dlg").forEach(d => { try { d.close(); d.remove(); } catch {} });
    const dlg = document.createElement("dialog");
    dlg.className = "cxg-scb-dlg";
    dlg.innerHTML = `
      <div class="cxg-scb-card">
        <button type="button" class="cxg-pclose" aria-label="Close">✕</button>
        <h2 class="cxg-scb-title">SUPER CASH BACK</h2>
        <div class="cxg-scb-stage">
          <img class="cxg-scb-chest-img" src="promo_assets/promo_chest.png" alt="Super Cash Back Treasure Chest">
          <div class="cxg-scb-badge"><small>Get</small><b>200%</b></div>
        </div>
        <div class="cxg-scb-ribbon">
          <div class="cxg-scb-col"><small>Cash</small><strong>₹500</strong></div>
          <span class="cxg-scb-op">+</span>
          <div class="cxg-scb-col"><small>Task Cashback</small><strong>₹1000</strong></div>
          <span class="cxg-scb-op">=</span>
          <div class="cxg-scb-col is-tot"><small>Total Get</small><strong>₹1500</strong></div>
        </div>
        <div class="cxg-scb-actions">
          <button type="button" class="cxg-scb-cta"><span>Add Cash</span><strong>₹500</strong></button>
          <button type="button" class="cxg-scb-other">Other Amount&gt;&gt;</button>
        </div>
      </div>
    `;
    document.body.append(dlg);
    const closeSelf = (chain) => {
      dlg.close(); dlg.remove();
      if (chain && typeof onCloseNext === "function") onCloseNext();
    };
    dlg.querySelector(".cxg-pclose").onclick = () => closeSelf(true);
    dlg.querySelector(".cxg-scb-cta").onclick = () => {
      closeSelf(false);
      if (typeof window.openAddCashScreen === "function") window.openAddCashScreen(500);
    };
    dlg.querySelector(".cxg-scb-other").onclick = () => {
      closeSelf(false);
      if (typeof window.openAddCashScreen === "function") window.openAddCashScreen(100);
    };
    dlg.showModal();
  };

  // ---------- Post-Login Popup 2: 3D Lucky Spin & Grand Prize Pool ----------
  window.openLuckySpinPopup = function () {
    document.querySelectorAll(".cxg-ls-dlg").forEach(d => { try { d.close(); d.remove(); } catch {} });
    const todayKey = "cxg-spin-" + new Date().toISOString().slice(0, 10);
    let spinsLeft = localStorage.getItem(todayKey) === "used" ? 0 : 1;
    let myTickets = Number(localStorage.getItem("cxg-ls-tickets") || 0);
    let totalRew = Number(localStorage.getItem("cxg-ls-rew") || 0);
    // Exact order matching 3D promo_wheel_disc.png starting at 12 o'clock clockwise:
    const slices = [
      { lbl: "Mystery",   type: "ticket", val: 1 },   // 0°   top purple gift
      { lbl: "2 Tickets", type: "ticket", val: 2 },   // 45°  top-right green ticket
      { lbl: "Thanks",    type: "none",   val: 0 },   // 90°  right purple broken heart
      { lbl: "₹10",       type: "cash",   val: 10 },  // 135° bottom-right red coins
      { lbl: "1 Ticket",  type: "ticket", val: 1 },   // 180° bottom gold ticket
      { lbl: "₹20",       type: "cash",   val: 20 },  // 225° bottom-left green coins
      { lbl: "Try Again", type: "none",   val: 0 },   // 270° left purple snowflake
      { lbl: "₹100",      type: "cash",   val: 100 }, // 315° top-left red ₹ coins
    ];
    const labelSvg = slices.map((s, i) => {
      const ang = i * 45;
      const rad = (ang - 90) * Math.PI / 180;
      const r = 71;
      const tx = 100 + r * Math.cos(rad);
      const ty = 100 + r * Math.sin(rad);
      return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="#fffdf0" stroke="#2d0611" stroke-width="2.2" paint-order="stroke" font-size="7.2" font-weight="900" transform="rotate(${ang} ${tx.toFixed(1)} ${ty.toFixed(1)})">${s.lbl}</text>`;
    }).join("");

    const dlg = document.createElement("dialog");
    dlg.className = "cxg-ls-dlg";
    dlg.innerHTML = `
      <div class="cxg-ls-card">
        <button type="button" class="cxg-pclose" aria-label="Close">✕</button>
        <div class="cxg-ls-top">
          <span class="cxg-ls-title">🎡 Lucky Spin</span>
          <span class="cxg-ls-pill">Code: <b id="cxg-ls-code">GALAXY</b></span>
          <span class="cxg-ls-pill">Total Rewards: <b id="cxg-ls-rew">₹${totalRew}</b> <button type="button" id="cxg-ls-wd">Withdraw</button></span>
        </div>
        <div class="cxg-ls-ticker"><span>🏆 r1****32 ₹1,33,720 &nbsp;★&nbsp; lr****yo ₹1,21,564 &nbsp;★&nbsp; 64****mz ₹1,09,407 &nbsp;★&nbsp; j7****2e ₹97,251 &nbsp;★&nbsp; ig****e ₹88,420</span></div>
        <div class="cxg-ls-grid">
          <div class="cxg-wheel-col">
            <div class="cxg-wheel-stage">
              <img class="cxg-wheel-bow" src="promo_assets/promo_bow.png" alt="">
              <div class="cxg-wheel-ptr"></div>
              <div class="cxg-wheel-rot" id="cxg-wheel-rot">
                <img class="cxg-wheel-img" src="promo_assets/promo_wheel_disc.png" alt="Lucky Spin Wheel">
                <svg class="cxg-wheel-labels" viewBox="0 0 200 200">${labelSvg}</svg>
              </div>
              <button type="button" class="cxg-spin-btn" id="cxg-spin-go" ${spinsLeft <= 0 ? "disabled" : ""}>SPIN</button>
            </div>
            <div class="cxg-ls-lefttag">Spins Left: <b id="cxg-ls-left">${spinsLeft}</b></div>
            <div class="cxg-ls-share">
              <button type="button" class="cxg-ls-wbtn" id="cxg-ls-share">📲 Share to Friends</button>
              <button type="button" class="cxg-ls-cbtn" id="cxg-ls-copy">Copy</button>
            </div>
            <div class="cxg-ls-subribbon">Invite one friend to earn 1 SPIN</div>
          </div>
          <div class="cxg-pool-card">
            <div class="cxg-rounds"><span class="purp">Round 1 ✓</span><span class="on">Round 2</span><span>Round 3 🔒</span><span>Round 4 🔒</span></div>
            <div class="cxg-draw-row">Draws in <b id="cxg-cd-h">23</b>:<b id="cxg-cd-m">59</b>:<b id="cxg-cd-s">59</b></div>
            <div class="cxg-pool-ribbon">Everyone Wins!</div>
            <div class="cxg-pool-sub">GRAND PRIZE POOL</div>
            <div class="cxg-pool-amt">₹23,78,952</div>
            <div class="cxg-pool-perks">
              <div><img class="cxg-perk-img" src="promo_assets/promo_crown.png" alt="Crown"><span>Top 10 Users<br>Share Grand Prize</span></div>
              <div><img class="cxg-perk-img" src="promo_assets/promo_gift.png" alt="Gift"><span>All Other Users<br>Get Guaranteed Rewards</span></div>
            </div>
            <div class="cxg-pool-more">More Tickets, Higher Chances to Win!</div>
            <div class="cxg-pool-foot">
              <span>🎫 My Tickets: <b id="cxg-ls-tkt">${myTickets}</b></span>
              <button type="button" id="cxg-ls-rec">Winning Records</button>
            </div>
          </div>
        </div>
        <div class="cxg-ls-msg" id="cxg-ls-msg"></div>
      </div>
    `;
    document.body.append(dlg);

    let cdSec = (23 * 3600) + (59 * 60) + 42;
    const cdInt = setInterval(() => {
      cdSec = Math.max(0, cdSec - 1);
      const eh = dlg.querySelector("#cxg-cd-h"), em = dlg.querySelector("#cxg-cd-m"), es = dlg.querySelector("#cxg-cd-s");
      if (eh) eh.textContent = String(Math.floor(cdSec / 3600)).padStart(2, "0");
      if (em) em.textContent = String(Math.floor((cdSec % 3600) / 60)).padStart(2, "0");
      if (es) es.textContent = String(cdSec % 60).padStart(2, "0");
    }, 1000);
    dlg.addEventListener("close", () => clearInterval(cdInt), { once: true });

    let refCode = "GALAXY";
    apiFetch("/refer").then(({ data }) => {
      if (data?.ok && data.referral_code) {
        refCode = data.referral_code;
        const cEl = dlg.querySelector("#cxg-ls-code");
        if (cEl) cEl.textContent = refCode;
      }
    }).catch(() => {});

    const setMsg = t => { const m = dlg.querySelector("#cxg-ls-msg"); if (m) m.textContent = t; };
    dlg.querySelector(".cxg-pclose").onclick = () => { dlg.close(); dlg.remove(); };
    dlg.querySelector("#cxg-ls-wd").onclick = () => { dlg.close(); dlg.remove(); openReferModal(); };
    dlg.querySelector("#cxg-ls-rec").onclick = () => setMsg("Tickets draw at end of round. More tickets = higher chance!");
    dlg.querySelector("#cxg-ls-copy").onclick = () => {
      navigator.clipboard?.writeText?.("https://galexy.zutech.online/?ref=" + encodeURIComponent(refCode)).catch(() => {});
      setMsg("Invite link copied! Code: " + refCode);
    };
    dlg.querySelector("#cxg-ls-share").onclick = () => {
      navigator.clipboard?.writeText?.(`Join Galaxy Club & get free bonus! Code: ${refCode} https://galexy.zutech.online/?ref=${encodeURIComponent(refCode)}`).catch(() => {});
      setMsg("Share message copied! Send to friends on WhatsApp.");
    };

    const spinBtn = dlg.querySelector("#cxg-spin-go");
    const wheelRot = dlg.querySelector("#cxg-wheel-rot");
    spinBtn.onclick = () => {
      if (spinsLeft <= 0) { setMsg("No spins left today! Invite a friend to earn more."); return; }
      spinsLeft--;
      localStorage.setItem(todayKey, "used");
      spinBtn.disabled = true;
      dlg.querySelector("#cxg-ls-left").textContent = "0";
      const pickPool = [0, 1, 3, 4, 5, 6];
      const winIdx = pickPool[Math.floor(Math.random() * pickPool.length)];
      const deg = 360 * 5 + (360 - winIdx * 45);
      wheelRot.style.transform = `rotate(${deg}deg)`;
      setTimeout(() => {
        const w = slices[winIdx];
        if (w.type === "ticket") {
          myTickets += w.val;
          localStorage.setItem("cxg-ls-tickets", String(myTickets));
          dlg.querySelector("#cxg-ls-tkt").textContent = String(myTickets);
          setMsg(`🎉 Congrats! You won ${w.lbl} for the Grand Prize Pool!`);
        } else if (w.type === "cash") {
          totalRew += w.val;
          localStorage.setItem("cxg-ls-rew", String(totalRew));
          dlg.querySelector("#cxg-ls-rew").textContent = "₹" + totalRew;
          setMsg(`🎉 You won ${w.lbl} Lucky Spin reward!`);
        } else {
          setMsg("Almost! Come back tomorrow or invite a friend to spin again.");
        }
      }, 4100);
    };

    dlg.showModal();
  };

  // Initial catalog + ticker + live config (OTP toggle + signup bonus ribbon)
  loadGamesCatalog();
  setTimeout(loadTicker, 1800);
  refreshOtpConfig();

  window.CodexAPI = {
    API_BASE,
    getToken,
    loginToServer,
    loadGamesCatalog,
    loadTicker,
    isGameDownloaded,
    queueBalanceDelta,
    fetchNextOutcome,
    refreshServerBalance,
    openMyHistoryModal,
    openVipModal,
    openDailyModal,
    openCashbackModal,
    openReferModal,
    openMailModal,
    refreshTileBadges,
    recordScore: (slug, score, unit) =>
      apiFetch("/game/record", { method: "POST", body: JSON.stringify({ game_slug: slug, score, unit }) }),
    getCatalog: () => catalogMap,
  };

  // ---------- v3.99.0 Force Direct In-App APK Auto-Update ----------
  (function initForceUpdater() {
    let updShown = false;
    let updBusy = false;

    function getInstalledCode() {
      try {
        if (window.CodexDownloader && typeof window.CodexDownloader.getVersionCode === "function") {
          const c = Number(window.CodexDownloader.getVersionCode());
          if (c > 0) return c;
        }
      } catch {}
      return 0; // Browser / older build
    }
    function getInstalledName() {
      try {
        if (window.CodexDownloader && typeof window.CodexDownloader.getVersionName === "function") {
          const n = String(window.CodexDownloader.getVersionName() || "").trim();
          if (n) return n;
        }
      } catch {}
      return (typeof appVersion !== "undefined" ? appVersion : "3.99.0");
    }

    function showUpdateOverlay(u, forced) {
      if (updShown && document.getElementById("cxg-force-upd")) return;
      updShown = true;
      const old = document.getElementById("cxg-force-upd");
      if (old) old.remove();

      const ov = document.createElement("div");
      ov.id = "cxg-force-upd";
      const curName = getInstalledName();
      const targetUrl = u.apk_url || "https://galexy.zutech.online/downloads/Galaxy-Club.apk";
      ov.innerHTML = `
        <div class="cxg-upd-card">
          <span class="cxg-upd-badge">${forced ? "⚠ REQUIRED UPDATE" : "★ NEW UPDATE"}</span>
          <h2>Update Available!</h2>
          <div class="cxg-upd-ver">v${curName}  →  v${u.latest_version_name || "latest"}</div>
          <p class="cxg-upd-note">${(u.notes || "New features & bug fixes. Please update now to continue playing.").replace(/[<>&]/g, "")}</p>
          <div class="cxg-upd-barwrap" id="cxg-upd-bw" hidden><div class="cxg-upd-bar" id="cxg-upd-bar"></div></div>
          <div class="cxg-upd-stat" id="cxg-upd-stat"></div>
          <button type="button" class="cxg-upd-go" id="cxg-upd-go">⬇ UPDATE NOW</button>
          ${forced ? "" : `<button type="button" class="cxg-upd-later" id="cxg-upd-later">Later</button>`}
        </div>
      `;
      document.body.append(ov);

      const barWrap = ov.querySelector("#cxg-upd-bw");
      const bar = ov.querySelector("#cxg-upd-bar");
      const stat = ov.querySelector("#cxg-upd-stat");
      const btn = ov.querySelector("#cxg-upd-go");
      const later = ov.querySelector("#cxg-upd-later");
      if (later) {
        later.onclick = () => { ov.remove(); updShown = false; };
      }

      window.__onApkUpdateProgress = (pct, done, total) => {
        barWrap.hidden = false;
        bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
        const mbD = (Number(done || 0) / 1048576).toFixed(1);
        const mbT = (Number(total || 0) / 1048576).toFixed(1);
        stat.textContent = `Downloading update... ${pct}% (${mbD} / ${mbT} MB)`;
      };

      window.__onApkUpdateDone = (ok, err) => {
        updBusy = false;
        if (ok) {
          bar.style.width = "100%";
          if (err === "PERMISSION_NEEDED") {
            stat.textContent = "Allow 'Install unknown apps' once — installer will open automatically!";
            btn.disabled = false;
            btn.textContent = "⬇ INSTALL AGAIN";
          } else {
            stat.textContent = "Opening installer... tap UPDATE on screen!";
            btn.disabled = false;
            btn.textContent = "⬇ OPEN INSTALLER";
          }
        } else {
          stat.style.color = "#fda4af";
          stat.textContent = err || "Download failed. Please retry.";
          btn.disabled = false;
          btn.textContent = "↻ RETRY UPDATE";
        }
      };

      btn.onclick = () => {
        if (updBusy) return;
        if (window.CodexDownloader && typeof window.CodexDownloader.downloadAndInstallApk === "function") {
          updBusy = true;
          btn.disabled = true;
          btn.textContent = "Downloading...";
          barWrap.hidden = false;
          bar.style.width = "2%";
          stat.style.color = "#bbf7d0";
          stat.textContent = "Connecting to server...";
          window.CodexDownloader.downloadAndInstallApk(targetUrl);
        } else {
          // Fallback external browser download
          window.open(targetUrl, "_blank");
          stat.textContent = "Download started in browser!";
        }
      };
    }

    async function checkForAppUpdate() {
      const myCode = getInstalledCode();
      if (myCode <= 0) return; // only run inside real Android APK
      try {
        const res = await fetch(`${API_BASE}/config?_t=${Date.now()}`, { cache: "no-store" });
        const cfg = await res.json();
        if (cfg?.deposit) window.__cxgDepositCfg = cfg.deposit;
        const u = cfg?.update;
        if (!u) return;
        const latest = Number(u.latest_version_code || 0);
        const minReq = Number(u.min_version_code || 0);
        // Once installed version >= latest, NEVER show update popup and clear cached APK!
        if (latest > 0 && myCode >= latest && myCode >= minReq) {
          const existing = document.getElementById("cxg-force-upd");
          if (existing) existing.remove();
          updShown = false;
          try { window.CodexDownloader?.clearUpdateCache?.(); } catch {}
          return;
        }
        const forced = (myCode < minReq) || (Boolean(u.force_update) && myCode < latest);
        if (forced || myCode < latest) {
          showUpdateOverlay(u, forced);
        }
      } catch {}
    }

    setTimeout(checkForAppUpdate, 1200);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkForAppUpdate();
    });
  })();


  // ---------- v4.0.1 JDB API Games as Native Lobby Tiles (No Header Button) ----------
  (function initJdbNativeTiles() {
    let jdbGames = [];
    let jdbLoaded = false;
    let jdbLaunching = false;
    let activeCatLabel = "All";

    function mapJdbToLobbyCat(cat) {
      const c = String(cat || "").toLowerCase();
      if (c.includes("card")) return ["all", "hot", "cards"];
      if (c.includes("crash") || c.includes("arcade")) return ["all", "hot", "reflex"];
      if (c.includes("lottery")) return ["all", "dice"];
      if (c.includes("table")) return ["all", "hot", "casino"];
      if (c.includes("fish")) return ["all", "hot", "casino"];
      return ["all", "slots"]; // Slots (272 games)
    }

    function currentLobbyCat() {
      return String(activeCatFilter || "all").toLowerCase();
    }

    function showToast(msg, isErr) {
      let t = document.getElementById("cxg-jdb-toast");
      if (!t) {
        t = document.createElement("div");
        t.id = "cxg-jdb-toast";
        t.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;padding:8px 18px;border-radius:999px;font-weight:800;font-size:12.5px;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.6);pointer-events:none;transition:opacity .2s";
        document.body.append(t);
      }
      t.style.background = isErr ? "#b91c1c" : "#15803d";
      t.style.opacity = "1";
      t.textContent = msg;
      clearTimeout(t._tm);
      t._tm = setTimeout(() => { t.style.opacity = "0"; }, 2600);
    }

    async function launchJdbTile(g, tileEl) {
      if (jdbLaunching) return;
      jdbLaunching = true;
      tileEl.classList.add("is-busy");
      showToast(`Opening ${g.name}...`);
      try {
        const { data } = await apiFetch("/jdb/launch", {
          method: "POST",
          body: JSON.stringify({ gtype: Number(g.gtype), mtype: Number(g.mtype), lang: "en" })
        });
        if (!data?.ok || !data.launch_url) {
          showToast(data?.error || "Please login first!", true);
          jdbLaunching = false;
          tileEl.classList.remove("is-busy");
          return;
        }
        if (window.CodexDownloader && typeof window.CodexDownloader.openJdbGameEx === "function") {
          window.CodexDownloader.openJdbGameEx(
            data.launch_url,
            g.name,
            Number(g.gtype),
            Number(g.mtype),
            String(data.orientation || g.orientation || "auto")
          );
        } else if (window.CodexDownloader && typeof window.CodexDownloader.openJdbGame === "function") {
          window.CodexDownloader.openJdbGame(data.launch_url, g.name);
        } else {
          window.open(data.launch_url, "_blank");
        }
      } catch {
        showToast("Network error launching game.", true);
      }
      jdbLaunching = false;
      tileEl.classList.remove("is-busy");
    }

    async function syncJdbExitWithRetry(attempt = 0) {
      try {
        const { data } = await apiFetch("/jdb/exit", { method: "POST" });
        if (data?.ok) {
          const balNum = Number(data.balance);
          if (!Number.isNaN(balNum) && typeof applyServerBalance === "function") {
            applyServerBalance(balNum);
          }
          if (data.pending && attempt < 3) {
            showToast("Settling game balance…");
            setTimeout(() => syncJdbExitWithRetry(attempt + 1), 1300);
            return;
          }
          if (data.returned > 0) {
            showToast(`✓ Balance synced: ₹${balNum.toFixed(2)}`);
          } else if (attempt === 0) {
            showToast(`✓ Balance: ₹${balNum.toFixed(2)}`);
          }
          return;
        }
      } catch {}
      if (attempt < 2) {
        setTimeout(() => syncJdbExitWithRetry(attempt + 1), 1300);
      }
    }

    window.__onJdbGameClosed = async () => {
      showToast("Syncing balance...");
      await syncJdbExitWithRetry(0);
    };

    let jiliGames = [];

    function mapJiliToLobbyCat(cat) {
      const c = String(cat || "").toLowerCase();
      if (c.includes("poker") || c.includes("card")) return ["all", "hot", "cards"];
      if (c.includes("fish")) return ["all", "hot", "casino"];
      if (c.includes("table") || c.includes("casino")) return ["all", "hot", "casino"];
      if (c.includes("lobby")) return ["all", "hot"];
      return ["all", "slots"];
    }

    async function launchJiliTile(g, tileEl) {
      if (jdbLaunching) return;
      jdbLaunching = true;
      tileEl.classList.add("is-busy");
      showToast(`Opening ${g.name}...`);
      try {
        const { data } = await apiFetch("/jili/launch", {
          method: "POST",
          body: JSON.stringify({ game_id: Number(g.game_id), lang: "en" })
        });
        if (!data?.ok || !data.launch_url) {
          showToast(data?.error || "JILI launch unavailable right now.", true);
          jdbLaunching = false;
          tileEl.classList.remove("is-busy");
          return;
        }
        if (window.CodexDownloader && typeof window.CodexDownloader.openJdbGameEx === "function") {
          window.CodexDownloader.openJdbGameEx(
            data.launch_url,
            g.name,
            -1,
            Number(g.game_id),
            String(g.orientation || "auto")
          );
        } else if (window.CodexDownloader && typeof window.CodexDownloader.openJdbGame === "function") {
          window.CodexDownloader.openJdbGame(data.launch_url, g.name);
        } else {
          window.open(data.launch_url, "_blank");
        }
      } catch {
        showToast("Network error launching JILI game.", true);
      }
      jdbLaunching = false;
      tileEl.classList.remove("is-busy");
    }

    window.__appendJdbTiles = (tilesEl, query) => {
      if (!tilesEl) return;
      // Remove any stale JDB/JILI tiles first to avoid duplicates
      tilesEl.querySelectorAll(".tile.jdb-tile").forEach(el => el.remove());
      const q = String(query || "").trim().toLowerCase();
      const cat = currentLobbyCat();
      const frag = document.createDocumentFragment();

      // Append enabled JILI games right after core games
      jiliGames.forEach(g => {
        const name = String(g.name || "");
        const gcat = String(g.category || "");
        if (q && !name.toLowerCase().includes(q) && !gcat.toLowerCase().includes(q) && !String(g.game_id || "").includes(q)) return;
        const cats = mapJiliToLobbyCat(gcat);
        if (cat && cat !== "all" && !cats.includes(cat)) return;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tile jdb-tile jili-tile";
        btn.dataset.jiliId = String(g.id);
        btn.dataset.jdbCats = cats.join(",");
        btn.dataset.gameName = name;
        btn.style.order = "9998";
        btn.style.setProperty("--tone", "#7e22ce");
        if (g.image_url) {
          const img = document.createElement("img");
          img.className = "jdb-tile-img";
          img.src = String(g.image_url);
          img.alt = name;
          img.loading = "lazy";
          img.decoding = "async";
          img.referrerPolicy = "no-referrer";
          btn.append(img);
        }
        const lbl = document.createElement("strong");
        lbl.textContent = name;
        const sm = document.createElement("small");
        sm.textContent = gcat || "JILI";
        btn.append(lbl, sm);
        btn.onclick = () => launchJiliTile(g, btn);
        frag.append(btn);
      });

      // Append enabled JDB games
      jdbGames.forEach(g => {
        const name = String(g.name || "");
        const gcat = String(g.category || "");
        if (q && !name.toLowerCase().includes(q) && !gcat.toLowerCase().includes(q) && !String(g.mtype || "").includes(q)) return;
        const cats = mapJdbToLobbyCat(gcat);
        if (cat && cat !== "all" && !cats.includes(cat)) return;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tile jdb-tile";
        btn.dataset.jdbId = String(g.id);
        btn.dataset.jdbCats = cats.join(",");
        btn.dataset.gameName = name;
        btn.style.order = "9999";
        btn.style.setProperty("--tone", "#581c87");
        if (g.image_url) {
          const img = document.createElement("img");
          img.className = "jdb-tile-img";
          img.src = String(g.image_url);
          img.alt = name;
          img.loading = "lazy";
          img.decoding = "async";
          img.referrerPolicy = "no-referrer";
          btn.append(img);
        }
        const lbl = document.createElement("strong");
        lbl.textContent = name;
        const sm = document.createElement("small");
        sm.textContent = gcat || "Slots";
        btn.append(lbl, sm);
        btn.onclick = () => launchJdbTile(g, btn);
        frag.append(btn);
      });
      tilesEl.append(frag);
    };

    let lastJdbSig = "";
    let lastJiliSig = "";
    async function loadJdbGames() {
      let changed = false;
      try {
        const res = await fetch(`${API_BASE}/jdb/games?_t=${Date.now()}`, { cache: "no-store" });
        const d = await res.json();
        const list = Array.isArray(d?.games) ? d.games : [];
        const sig = list.map(g => `${g.id}:${g.image_url || ""}:${g.orientation || ""}`).join("|");
        if (sig !== lastJdbSig) {
          lastJdbSig = sig;
          jdbGames = list;
          changed = true;
        }
        jdbLoaded = true;
      } catch {}
      try {
        const res2 = await fetch(`${API_BASE}/jili/games?_t=${Date.now()}`, { cache: "no-store" });
        const d2 = await res2.json();
        const list2 = Array.isArray(d2?.games) ? d2.games : [];
        const sig2 = list2.map(g => `${g.id}:${g.image_url || ""}:${g.orientation || ""}`).join("|");
        if (sig2 !== lastJiliSig) {
          lastJiliSig = sig2;
          jiliGames = list2;
          changed = true;
        }
      } catch {}
      if (changed) {
        const grid = document.getElementById("tiles");
        const q = (document.getElementById("search")?.value || "").trim();
        if (grid && grid.children.length > 0) {
          window.__appendJdbTiles(grid, q);
          applyCategoryFilter(false);
        } else if (typeof window.render === "function") {
          window.render();
        }
      }
    }

    // Re-sync instantly when returning from background (picks up Admin Panel +/- toggles immediately!)
    loadJdbGames();
    setTimeout(loadJdbGames, 1800);
    setInterval(() => {
      if (!document.hidden) loadJdbGames();
    }, 10000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) loadJdbGames();
    });
  })();

})();
