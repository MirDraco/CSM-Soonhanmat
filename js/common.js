// =========================================================
// common.js — 모든 화면이 같이 쓰는 코드 (담당: 박민찬)
// 화면 파일에서 data.js → common.js → 화면.js 순서로 불러와요.
// =========================================================

// ---------- 라이트/다크 모드 ----------
// 기본은 라이트 모드예요. 오른쪽 위 버튼을 누르면 바뀌고,
// 고른 모드는 브라우저에 기억해서 다른 화면으로 가도 그대로 유지돼요.
// (기억이 안 되는 브라우저면 그냥 라이트 모드로 시작해요.)
const THEME_KEY = "soonhanmat-theme";

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch (e) {
    return "light";
  }
}

function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.dataset.theme = "dark";
  } else {
    delete document.documentElement.dataset.theme;
  }
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    // 저장이 막혀 있어도 지금 화면에서는 바뀌어요.
  }
}

function renderThemeToggle() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "theme-toggle";

  function update() {
    const isDark = document.documentElement.dataset.theme === "dark";
    // Font Awesome 아이콘: 라이트일 때 달(다크로 바꾸기), 다크일 때 해(라이트로 바꾸기)
    button.innerHTML = isDark
      ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
    button.setAttribute("aria-label", isDark ? "라이트 모드로 바꾸기" : "다크 모드로 바꾸기");
  }

  button.addEventListener("click", function () {
    const isDark = document.documentElement.dataset.theme === "dark";
    applyTheme(isDark ? "light" : "dark");
    update();
  });

  update();
  document.body.appendChild(button);
}

// 화면이 그려지기 전에 저장된 모드를 먼저 적용해요.
applyTheme(getSavedTheme());
document.addEventListener("DOMContentLoaded", renderThemeToggle);
