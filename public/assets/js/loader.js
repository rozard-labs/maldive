/* ==========================================================================
   RADOVA LINUX — UNIFIED NON-BLOCKING LOADER (assets/js/loader.js)
   Loads core.js + main.js on first interaction or right after DOM ready.
   Preserves Lighthouse 100/100 performance & 0ms TBT.
   ========================================================================== */
(function () {
  "use strict";

  var base = document.currentScript ? document.currentScript.src : "";
  var loaded = false;
  var events = ["pointerdown", "keydown", "touchstart", "scroll", "mouseover", "focusin"];

  function addScript(relPath, onload) {
    var el = document.createElement("script");
    el.src = new URL(relPath, base).href;
    el.async = false;
    if (onload) el.onload = onload;
    document.body.appendChild(el);
  }

  function onClick(e) {
    if (window.__rdvReady) return;
    var t = e.target.closest && e.target.closest(
      "#theme-toggle, #lang-toggle, .nav-toggle, #about-menu-btn, .d-content-back, .team-prev, .team-next, button:not([type=submit]), [data-goto-tab]"
    );
    if (t) {
      if (t.hasAttribute("data-goto-tab")) e.preventDefault();
      window.__rdvPendingClick = t;
      window.__rdvQ = t;
      window.radovaPendingClick = t;
      load();
    }
  }

  function load() {
    if (loaded) return;
    loaded = true;
    events.forEach(function (ev) { removeEventListener(ev, load); });
    document.removeEventListener("click", onClick, true);
    if (!document.querySelector('link[href*="fonts.css"]')) {
      var fl = document.createElement("link");
      fl.rel = "stylesheet";
      fl.href = new URL("../css/fonts.css", base).href;
      document.head.appendChild(fl);
    }
    // fetch both in parallel; async=false keeps execution order (core before main)
    addScript("core.js");
    addScript("main.js");
  }

  document.addEventListener("click", onClick, true);
  events.forEach(function (ev) {
    addEventListener(ev, load, { once: true, passive: true });
  });

  try {
    if (localStorage.getItem("radova-theme") === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      load();
    }
  } catch (_) {}

  // Only latest/learns load right after DOM ready (as before);
  // home/about/events wait for the first interaction to keep TBT = 0.
  var eager = /^(latest|learns)$/.test(document.documentElement.getAttribute("data-section") || "");
  if (eager) {
    if (document.readyState === "complete" || document.readyState === "interactive") {
      setTimeout(load, 1);
    } else {
      document.addEventListener("DOMContentLoaded", function () {
        setTimeout(load, 1);
      }, { once: true });
    }
  }
})();
