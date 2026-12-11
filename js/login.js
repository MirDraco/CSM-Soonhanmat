// =========================================================
// login.js — 0 로그인 화면 전용 동작 (담당: 박민찬)
// 앱 입장 시 스플래시(로딩) 화면을 1.5초 보여 준 뒤 로그인 화면으로 크로스 페이드해요.
// =========================================================

const SPLASH_DURATION_MS = 1500;
const SPLASH_FADE_MS = 450;

function runSplash() {
  const splash = document.getElementById("splash");
  if (!splash) {
    document.body.classList.remove("is-splashing");
    return;
  }

  // index.html을 열 때마다 1.5초 끝까지 재생한 뒤 로그인 화면으로 크로스 페이드
  setTimeout(function () {
    splash.classList.add("is-leaving");
    document.body.classList.remove("is-splashing");

    setTimeout(function () {
      splash.remove();
    }, SPLASH_FADE_MS);
  }, SPLASH_DURATION_MS);
}

document.addEventListener("DOMContentLoaded", runSplash);
