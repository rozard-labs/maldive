/* ==========================================================================
   RADOVA LINUX — CORE RUNTIME (assets/js/core.js)
   Unified global utilities & shell helpers for all Radova Web sections.
   Engine-Generator Ready: Pure Vanilla JS, zero dependencies.
   ========================================================================== */
(function (global) {
  "use strict";

  var RadovaCore = {
    version: "1.0.0",

    detectSection: function () {
      var explicit = document.documentElement.getAttribute("data-section") ||
        (document.body && document.body.getAttribute("data-section"));
      if (explicit) return explicit.toLowerCase();

      var p = (global.location && global.location.pathname || "/").toLowerCase();
      if (/\/about(\/|$)/.test(p)) return "about";
      if (/\/events(\/|$)/.test(p)) return "events";
      if (/\/latest(\/|$)/.test(p)) return "latest";
      if (/\/learns(\/|$)/.test(p)) return "learns";
      return "home";
    },

    getTheme: function () {
      try {
        return localStorage.getItem("radova-theme") ||
          document.documentElement.getAttribute("data-theme") || "light";
      } catch (_) {
        return document.documentElement.getAttribute("data-theme") || "light";
      }
    },

    setTheme: function (theme) {
      var next = theme === "dark" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("radova-theme", next); } catch (_) {}
      return next;
    },

    getLang: function () {
      return (document.documentElement.getAttribute("lang") || "en").toLowerCase();
    },

    isRTL: function () {
      return document.documentElement.getAttribute("dir") === "rtl" ||
        this.getLang().indexOf("ar") === 0;
    },

    syncRTL: function () {
      if (this.getLang().indexOf("ar") === 0 && !document.documentElement.getAttribute("dir")) {
        document.documentElement.setAttribute("dir", "rtl");
      }
    }
  };

  RadovaCore.syncRTL();
  global.RadovaCore = RadovaCore;
})(window);
