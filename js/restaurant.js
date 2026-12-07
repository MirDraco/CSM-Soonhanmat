// js/restaurant.js — 3 식당 화면 인터랙션
const RESTAURANTS = [
  { id: 1, name: "크앙분식", category: "분식", menu: "스팸마요덮밥", price: 6500, location: "향설 2 식당", walk: 3 },
  { id: 2, name: "학생회관 한식 코너", category: "한식", menu: "오늘의 백반", price: 5500, location: "학생회관 1층", walk: 2 },
  { id: 3, name: "향설 2 식당 중식 코너", category: "중식", menu: "짜장면·탕수육 세트", price: 9000, location: "향설 2 식당", walk: 3 },
  { id: 4, name: "향설 2 식당 일식 코너", category: "일식", menu: "로스카츠 정식", price: 9500, location: "향설 2 식당", walk: 3 },
  { id: 5, name: "학생회관 양식 코너", category: "양식", menu: "크림 파스타", price: 8500, location: "학생회관 1층", walk: 2 },
  { id: 6, name: "향설 버거", category: "패스트푸드", menu: "치즈버거 세트", price: 7800, location: "향설 1관", walk: 4 },
  { id: 7, name: "학생회관 분식 코너", category: "분식", menu: "떡볶이·김밥", price: 6000, location: "학생회관 1층", walk: 2 },
  { id: 8, name: "향설 2 식당 한식 코너", category: "한식", menu: "제육덮밥", price: 7500, location: "향설 2 식당", walk: 3 }
];

document.addEventListener("DOMContentLoaded", function () {
  const dom = {
    categoryChips: document.getElementById("category-chips"),
    restaurantList: document.getElementById("restaurant-list"),
    restaurantCount: document.getElementById("restaurant-count"),
    restaurantEmpty: document.getElementById("restaurant-empty"),
    modal: document.getElementById("restaurant-modal"),
    modalSummary: document.getElementById("modal-restaurant-summary"),
    closeButton: document.getElementById("btn-modal-close"),
    cancelButton: document.getElementById("btn-cancel-restaurant"),
    confirmButton: document.getElementById("btn-confirm-restaurant")
  };
  const state = { category: "전체", selectedRestaurant: null, previousFocus: null };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderRestaurants() {
    const filtered = RESTAURANTS.filter(function (restaurant) {
      return state.category === "전체" || restaurant.category === state.category;
    });

    dom.restaurantCount.textContent = filtered.length + "곳";
    dom.restaurantEmpty.hidden = filtered.length > 0;
    dom.restaurantList.innerHTML = filtered.map(function (restaurant) {
      return (
        '<button class="restaurant-card" type="button" data-restaurant-id="' + escapeHtml(restaurant.id) + '"' +
        ' aria-label="' + escapeHtml(restaurant.name + ", " + restaurant.menu + ", " + restaurant.price.toLocaleString("ko-KR") + "원") + '">' +
        '<span class="restaurant-icon" aria-hidden="true"><i class="fa-solid fa-utensils"></i></span>' +
        '<span class="restaurant-card-body">' +
        '<span class="restaurant-card-heading">' +
        '<span class="card-title">' + escapeHtml(restaurant.name) + '</span>' +
        '<span class="restaurant-category">' + escapeHtml(restaurant.category) + '</span>' +
        '</span>' +
        '<span class="restaurant-menu caption">' + escapeHtml(restaurant.menu) + ' · ' + restaurant.price.toLocaleString("ko-KR") + '원</span>' +
        '<span class="restaurant-meta">' +
        '<span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>' + escapeHtml(restaurant.location) + '</span>' +
        '<span><i class="fa-regular fa-clock" aria-hidden="true"></i>도보 ' + escapeHtml(restaurant.walk) + '분</span>' +
        '</span>' +
        '</span>' +
        '<i class="fa-solid fa-chevron-right restaurant-arrow" aria-hidden="true"></i>' +
        '</button>'
      );
    }).join("");
  }

  function openModal(restaurant, trigger) {
    state.selectedRestaurant = restaurant;
    state.previousFocus = trigger;
    dom.modalSummary.innerHTML =
      '<strong class="card-title">' + escapeHtml(restaurant.name) + '</strong>' +
      '<span class="caption">' + escapeHtml(restaurant.menu) + ' · ' + restaurant.price.toLocaleString("ko-KR") + '원</span>' +
      '<span class="caption">' + escapeHtml(restaurant.location) + '</span>';
    dom.modal.hidden = false;
    dom.confirmButton.focus();
  }

  function closeModal() {
    dom.modal.hidden = true;
    state.selectedRestaurant = null;
    if (state.previousFocus) state.previousFocus.focus();
  }

  dom.categoryChips.addEventListener("click", function (event) {
    const chip = event.target.closest("button[data-category]");
    if (!chip) return;

    state.category = chip.dataset.category;
    dom.categoryChips.querySelectorAll("button[data-category]").forEach(function (item) {
      const selected = item === chip;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderRestaurants();
  });

  dom.restaurantList.addEventListener("click", function (event) {
    const card = event.target.closest("button[data-restaurant-id]");
    if (!card) return;
    const restaurant = RESTAURANTS.find(function (item) {
      return String(item.id) === card.dataset.restaurantId;
    });
    if (restaurant) openModal(restaurant, card);
  });

  dom.closeButton.addEventListener("click", closeModal);
  dom.cancelButton.addEventListener("click", closeModal);
  dom.modal.addEventListener("click", function (event) {
    if (event.target === dom.modal) closeModal();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !dom.modal.hidden) closeModal();
  });

  dom.confirmButton.addEventListener("click", function () {
    if (!state.selectedRestaurant) return;
    const place = state.selectedRestaurant.name + " (" + state.selectedRestaurant.location + ")";
    window.location.href = "mate.html?restaurant=" + encodeURIComponent(place);
  });

  renderRestaurants();
});
