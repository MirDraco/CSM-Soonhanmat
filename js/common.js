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

  let transitionTimer = null;

  button.addEventListener("click", function () {
    const isDark = document.documentElement.dataset.theme === "dark";
    // 버튼 클릭 시에만 부드러운 페이드 전환을 켜요 (페이지 첫 로딩 깜빡임 방지)
    document.documentElement.classList.add("theme-transition");
    applyTheme(isDark ? "light" : "dark");
    update();

    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(function () {
      document.documentElement.classList.remove("theme-transition");
    }, 450);
  });

  update();
  const container = document.querySelector(".app") || document.body;
  container.appendChild(button);
}

// ---------- 하단 탭 (로그인 화면을 뺀 모든 화면에 그려요) ----------
const TAB_ITEMS = [
  { page: "main", href: "main.html", label: "메인", icon: "fa-solid fa-house" },
  { page: "mate", href: "mate.html", label: "메이트 찾기", icon: "fa-solid fa-user-group" },
  { page: "restaurant", href: "restaurant.html", label: "식당", icon: "fa-solid fa-utensils" },
  { page: "mypage", href: "mypage.html", label: "마이", icon: "fa-solid fa-user" }
];

function renderTabbar() {
  const currentPage = document.body.dataset.page;
  if (!currentPage || currentPage === "login") return;

  const nav = document.createElement("nav");
  nav.className = "tabbar";
  nav.setAttribute("aria-label", "하단 메뉴");

  TAB_ITEMS.forEach(function (item) {
    const link = document.createElement("a");
    link.href = item.href;
    if (item.page === currentPage) {
      link.className = "active";
      link.setAttribute("aria-current", "page");
    }
    link.innerHTML =
      '<i class="' + item.icon + '" aria-hidden="true"></i>' +
      '<span>' + item.label + '</span>';
    nav.appendChild(link);
  });

  document.body.appendChild(nav);
}

// 화면이 그려지기 전에 저장된 모드를 먼저 적용해요.
applyTheme(getSavedTheme());
document.addEventListener("DOMContentLoaded", function () {
  renderThemeToggle();
  renderTabbar();
});
