// =========================================================
// main.js — 1 메인 화면 동작 (담당: 박민찬)
// data.js → common.js → main.js 순서로 불러와요.
// =========================================================

(function () {
  "use strict";

  const PROFILE_STORAGE_KEY = "soonhanmat-profile";

  function getSyncedNickname() {
    const fallback = typeof me !== "undefined" && me && me.nick ? me.nick : "김순대";
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.nickname === "string" && parsed.nickname.trim()) {
        return parsed.nickname.trim();
      }
      return fallback;
    } catch (e) {
      return fallback;
    }
  }

  function renderGreetingName() {
    const nameEl = document.getElementById("mainGreetingName");
    if (!nameEl) return;
    nameEl.textContent = getSyncedNickname();
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderGreetingName();

    window.addEventListener("pageshow", function (event) {
      if (event.persisted) {
        renderGreetingName();
      }
    });

    window.addEventListener("storage", function (event) {
      if (event.key === PROFILE_STORAGE_KEY) {
        renderGreetingName();
      }
    });
  });
})();
