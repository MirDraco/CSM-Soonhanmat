// js/restaurant.js — 3 식당 화면 인터랙션
// data.js → common.js → restaurant.js 순서로 불러와요.

document.addEventListener("DOMContentLoaded", function () {
  const restaurantListData =
    typeof restaurants !== "undefined" && Array.isArray(restaurants) ? restaurants : [];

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
    const filtered = restaurantListData.filter(function (restaurant) {
      return state.category === "전체" || restaurant.category === state.category;
    });

    dom.restaurantCount.textContent = filtered.length + "곳";
    dom.restaurantEmpty.hidden = filtered.length > 0;
    dom.restaurantList.innerHTML = filtered.map(function (restaurant) {
      return (
        '<button class="restaurant-card" type="button" data-restaurant-id="' + escapeHtml(restaurant.id) + '"' +
        ' aria-label="' + escapeHtml(restaurant.name + ", " + restaurant.category + ", " + restaurant.location) + '">' +
        '<span class="restaurant-icon" aria-hidden="true"><i class="fa-solid fa-utensils"></i></span>' +
        '<span class="restaurant-card-body">' +
        '<span class="restaurant-card-heading">' +
        '<span class="card-title">' + escapeHtml(restaurant.name) + '</span>' +
        '<span class="restaurant-category">' + escapeHtml(restaurant.category) + '</span>' +
        '</span>' +
        '<span class="restaurant-meta">' +
        '<span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>' + escapeHtml(restaurant.location) + '</span>' +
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
      '<div class="modal-summary-head">' +
      '<strong class="card-title">' + escapeHtml(restaurant.name) + '</strong>' +
      '<span class="restaurant-category">' + escapeHtml(restaurant.category) + '</span>' +
      '</div>' +
      '<span class="restaurant-meta"><span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>' +
      escapeHtml(restaurant.location) + '</span></span>';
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
    const restaurant = restaurantListData.find(function (item) {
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
    window.location.href = "mate.html?restaurant=" + encodeURIComponent(String(state.selectedRestaurant.id));
  });

  renderRestaurants();
});
