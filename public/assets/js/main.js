/* ==========================================================================
   RADOVA LINUX — MAIN SECTION DISPATCHER (assets/js/main.js)
   Routes section-specific interactive bundles cleanly for:
   - home, about (+ contact.js), events (+ htmx), latest (+ htmx), learns (+ hero-defer)
   Engine-Generator Ready: reads data-section or pathname automatically.
   ========================================================================== */
(function (global) {
  "use strict";

  var scriptEl = document.currentScript;
  var baseUrl = scriptEl ? scriptEl.src : "";

  function loadScript(relPath, onload) {
    var el = document.createElement("script");
    el.src = new URL(relPath, baseUrl).href;
    el.async = false;
    if (onload) el.onload = onload;
    document.body.appendChild(el);
    return el;
  }

  function needsHtmx(section) {
    if (document.querySelector("[hx-get], [hx-post], [hx-boost], [hx-target]")) return true;
    return section === "events" || section === "latest";
  }

  function init() {
    var core = global.RadovaCore;
    var section = core ? core.detectSection() : "home";

    if (needsHtmx(section)) {
      var injectHtmx = function () { loadScript("../htmx.min.js"); };
      if (document.readyState === "complete") injectHtmx();
      else global.addEventListener("load", injectHtmx, { once: true });
    }

    var bundleMap = {
      home: "legacy/home.bundle.js",
      about: "legacy/about.bundle.js",
      events: "legacy/events.bundle.js",
      latest: "legacy/latest.bundle.js",
      learns: "legacy/learns.bundle.js"
    };

    var bundle = bundleMap[section] || bundleMap.home;

    loadScript(bundle, function () {
      global.__rdvReady = true;
      global.radovaReady = true;

      // contact.js is included directly by about/contact pages.
      // learns/events bundles consume __rdvQ / radovaPendingClick themselves;
      // home/about/latest bundles need the click replayed.
      var pending = global.__rdvPendingClick;
      global.__rdvPendingClick = null;
      if (pending && (section === "home" || section === "about" || section === "latest")) {
        pending.click();
      }
    });
  }

  init();
})(window);
