// =========================================================
// mate.js — 2 메이트 찾기 화면 동작 (담당: 양한세)
// data.js → common.js → mate.js 순서로 불러와요.
// =========================================================

(function () {
  "use strict";

  // ---------- 기본 더미 데이터 (js/data.js가 아직 없을 때만 사용) ----------
  const FALLBACK_ME = {
    nick: "김순대",
    grade: 2,
    note: "복학",
    free: [
      { day: "화", start: "12:00", end: "13:30" },
      { day: "목", start: "12:00", end: "13:30" }
    ],
    food: "한식",
    photo: ""
  };

  const FALLBACK_STUDENTS = [
    {
      id: 1,
      nick: "국밥러버",
      major: "경영학과",
      grade: 2,
      free: [
        { day: "화", start: "12:00", end: "13:30" },
        { day: "목", start: "12:00", end: "13:30" }
      ],
      food: "한식",
      photo: ""
    },
    {
      id: 2,
      nick: "마라중독",
      major: "컴퓨터소프트웨어공학과",
      grade: 3,
      free: [{ day: "화", start: "12:00", end: "13:30" }],
      food: "중식",
      photo: ""
    },
    {
      id: 3,
      nick: "파스타조아",
      major: "미디어커뮤니케이션학과",
      grade: 2,
      free: [{ day: "목", start: "12:00", end: "13:30" }],
      food: "양식",
      photo: ""
    },
    {
      id: 4,
      nick: "돈까스장인",
      major: "전자공학과",
      grade: 4,
      free: [
        { day: "화", start: "12:00", end: "13:30" },
        { day: "수", start: "13:00", end: "14:30" }
      ],
      food: "일식",
      photo: ""
    },
    {
      id: 5,
      nick: "떡볶이요정",
      major: "간호학과",
      grade: 1,
      free: [{ day: "목", start: "12:00", end: "13:30" }],
      food: "분식",
      photo: ""
    },
    {
      id: 6,
      nick: "제육대장",
      major: "기계공학과",
      grade: 2,
      free: [{ day: "화", start: "12:30", end: "14:00" }],
      food: "한식",
      photo: ""
    },
    {
      id: 7,
      nick: "버거킹덤",
      major: "정보보호학과",
      grade: 3,
      free: [
        { day: "월", start: "12:00", end: "13:30" },
        { day: "목", start: "12:00", end: "13:30" }
      ],
      food: "패스트푸드",
      photo: ""
    },
    {
      id: 8,
      nick: "라멘덕후",
      major: "건축학과",
      grade: 2,
      free: [{ day: "수", start: "12:00", end: "13:30" }],
      food: "일식",
      photo: ""
    }
  ];

  const FALLBACK_RESTAURANTS = [
    { id: 1, name: "크앙분식", menu: "스팸마요덮밥", price: 6500, location: "향설 2 식당", walk: 3 },
    { id: 2, name: "순대국밥집", menu: "얼큰순대국밥", price: 8500, location: "정문 앞", walk: 5 },
    { id: 3, name: "만리장성", menu: "짜장면·탕수육 세트", price: 9000, location: "후문 상가", walk: 7 },
    { id: 4, name: "카츠하우스", menu: "로스카츠 정식", price: 9500, location: "신창역 방면", walk: 8 },
    { id: 5, name: "올리브키친", menu: "크림 파스타", price: 10500, location: "정문 앞", walk: 6 },
    { id: 6, name: "학식 코너 A", menu: "오늘의 백반", price: 5500, location: "학생회관 1층", walk: 2 },
    { id: 7, name: "향설 버거", menu: "치즈버거 세트", price: 7800, location: "향설 1관 근처", walk: 4 },
    { id: 8, name: "홍대 마라탕", menu: "소고기 마라탕", price: 10000, location: "후문 상가", walk: 6 }
  ];

  const BASE_FOOD_CATEGORIES = ["전체", "한식", "중식", "일식", "양식", "분식", "베트남"];
  const MY_FOOD_FILTER = "__MY_PREF__";
  const MATCH_STORAGE_KEY = "soonhanmat-matches";
  const CANCELLED_DEFAULT_KEY = "soonhanmat-cancelled-defaults";
  const FREE_TIMES_STORAGE_KEY = "soonhanmat-free-times";
  const FOODS_STORAGE_KEY = "soonhanmat-foods";
  const PROFILE_STORAGE_KEY = "soonhanmat-profile";

  function parseSavedFreeSlot(item) {
    if (!item || typeof item !== "object") return null;
    const rawDay = String(item.day || "").trim();
    const day = rawDay.replace(/요일$/, "");
    if (!day) return null;

    if (item.start && item.end) {
      return { day: day, start: String(item.start), end: String(item.end) };
    }

    const match = String(item.slot || "").match(/(\d{1,2}:\d{2})\s*~\s*(\d{1,2}:\d{2})/);
    if (!match) return null;
    return { day: day, start: match[1], end: match[2] };
  }

  function loadSyncedMe() {
    const baseMe = typeof me !== "undefined" && me ? me : FALLBACK_ME;
    const defaultFoods = Array.isArray(baseMe.foods)
      ? baseMe.foods.slice()
      : (baseMe.food ? [baseMe.food] : []);
    const synced = Object.assign({}, baseMe, {
      free: Array.isArray(baseMe.free) ? baseMe.free.slice() : [],
      foods: defaultFoods
    });

    try {
      const freeRaw = localStorage.getItem(FREE_TIMES_STORAGE_KEY);
      if (freeRaw !== null) {
        const parsedFree = JSON.parse(freeRaw);
        if (Array.isArray(parsedFree)) {
          synced.free = parsedFree.map(parseSavedFreeSlot).filter(Boolean);
        }
      }
    } catch (e) {
      // 저장소 접근이 막혀 있으면 기본값을 유지해요.
    }

    try {
      const foodsRaw = localStorage.getItem(FOODS_STORAGE_KEY);
      if (foodsRaw !== null) {
        const parsedFoods = JSON.parse(foodsRaw);
        if (Array.isArray(parsedFoods)) {
          synced.foods = parsedFoods.filter(Boolean);
          synced.food = synced.foods.join(", ");
        }
      }
    } catch (e) {
      // 저장소 접근이 막혀 있으면 기본값을 유지해요.
    }

    try {
      const profileRaw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (profileRaw) {
        const parsedProfile = JSON.parse(profileRaw);
        if (parsedProfile && typeof parsedProfile.nickname === "string" && parsedProfile.nickname.trim()) {
          synced.nick = parsedProfile.nickname.trim();
        }
      }
    } catch (e) {
      // 저장소 접근이 막혀 있으면 기본값을 유지해요.
    }

    return synced;
  }

  // data.js 전역 변수가 있으면 우선 사용하고, 마이 페이지 저장값과 동기화해요.
  let currentMe = loadSyncedMe();
  const studentList = typeof students !== "undefined" && Array.isArray(students) ? students : FALLBACK_STUDENTS;
  const restaurantList = typeof restaurants !== "undefined" && Array.isArray(restaurants) ? restaurants : FALLBACK_RESTAURANTS;

  function loadSavedMatches() {
    try {
      const raw = localStorage.getItem(MATCH_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveMatchRecord(record) {
    try {
      const list = loadSavedMatches();
      list.unshift(record);
      localStorage.setItem(MATCH_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // localStorage가 막혀 있어도 URL 쿼리로 마이 페이지에 전달해요.
    }
  }

  function loadCancelledDefaultIds() {
    try {
      const raw = localStorage.getItem(CANCELLED_DEFAULT_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
    } catch (e) {
      return new Set();
    }
  }

  function syncRequestedIds() {
    state.requestedIds.clear();

    loadSavedMatches().forEach(function (item) {
      if (item && item.studentId != null && item.status !== "취소") {
        state.requestedIds.add(Number(item.studentId));
      }
    });

    const defaultMatchList = typeof matches !== "undefined" && Array.isArray(matches) ? matches : [];
    const cancelledDefaults = loadCancelledDefaultIds();
    defaultMatchList.forEach(function (item) {
      if (
        item &&
        item.studentId != null &&
        item.status === "신청됨" &&
        !cancelledDefaults.has(String(item.id))
      ) {
        state.requestedIds.add(Number(item.studentId));
      }
    });

    if (state.selectedStudentId !== null && state.requestedIds.has(state.selectedStudentId)) {
      state.selectedStudentId = null;
    }
  }

  // ---------- 화면 상태 ----------
  const state = {
    food: "전체",
    timeIndex: -1, // -1: 전체, 0 이상: currentMe.free[timeIndex]
    placeValue: "", // "": 미선택, 식당 id 문자열, 또는 "custom"
    customPlace: "",
    prefilledFromRestaurant: false,
    selectedStudentId: null,
    requestedIds: new Set(),
    pendingMatchStudent: null,
    isLoadingMatch: false
  };

  // ---------- 로딩 애니메이션 타이머 ----------
  let dotTimer = null;
  let matchTimer = null;
  let doneTimer = null;

  function clearMatchingTimers() {
    if (dotTimer) {
      clearInterval(dotTimer);
      dotTimer = null;
    }
    if (matchTimer) {
      clearTimeout(matchTimer);
      matchTimer = null;
    }
    if (doneTimer) {
      clearTimeout(doneTimer);
      doneTimer = null;
    }
  }

  // ---------- DOM 참조 ----------
  let dom = {};

  // ---------- 유틸리티 ----------
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toMinutes(timeStr) {
    if (!timeStr || typeof timeStr !== "string") return -1;
    const parts = timeStr.split(":");
    if (parts.length !== 2) return -1;
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (Number.isNaN(h) || Number.isNaN(m)) return -1;
    return h * 60 + m;
  }

  function isSlotOverlapping(a, b) {
    if (!a || !b || a.day !== b.day) return false;
    const aStart = toMinutes(a.start);
    const aEnd = toMinutes(a.end);
    const bStart = toMinutes(b.start);
    const bEnd = toMinutes(b.end);
    if (aStart < 0 || aEnd < 0 || bStart < 0 || bEnd < 0) {
      return a.start === b.start && a.end === b.end;
    }
    return aStart < bEnd && bStart < aEnd;
  }

  function formatSlot(slot) {
    if (!slot) return "";
    return slot.day + " " + slot.start + "~" + slot.end;
  }

  function getMyFreeSlots() {
    return Array.isArray(currentMe.free) ? currentMe.free : [];
  }

  function getMyPreferredFoods() {
    if (Array.isArray(currentMe.foods)) {
      return currentMe.foods.filter(Boolean);
    }
    return currentMe.food ? [currentMe.food] : [];
  }

  function hasOverlapWithMe(student) {
    const mySlots = getMyFreeSlots();
    const stuSlots = Array.isArray(student.free) ? student.free : [];
    return mySlots.some(function (mySlot) {
      return stuSlots.some(function (stuSlot) {
        return isSlotOverlapping(mySlot, stuSlot);
      });
    });
  }

  function getSelectedTimeSlot() {
    const mySlots = getMyFreeSlots();
    if (state.timeIndex >= 0 && state.timeIndex < mySlots.length) {
      return mySlots[state.timeIndex];
    }
    return null;
  }

  function getFoodCategories() {
    const list = BASE_FOOD_CATEGORIES.slice();
    studentList.forEach(function (student) {
      if (student.food && list.indexOf(student.food) === -1) {
        list.push(student.food);
      }
    });
    return list;
  }

  function findRestaurantById(id) {
    return restaurantList.find(function (r) {
      return String(r.id) === String(id);
    }) || null;
  }

  function getPlaceDisplayInfo() {
    if (!state.placeValue) {
      return { selected: false, label: "미정 (만나서 정하기)", restaurantId: "" };
    }
    if (state.placeValue === "custom") {
      const trimmed = state.customPlace.trim();
      if (!trimmed) {
        return { selected: false, label: "미정 (만나서 정하기)", restaurantId: "" };
      }
      return { selected: true, label: trimmed, restaurantId: "" };
    }
    const rest = findRestaurantById(state.placeValue);
    if (!rest) {
      return { selected: false, label: "미정 (만나서 정하기)", restaurantId: "" };
    }
    const label = rest.location ? rest.name + " (" + rest.location + ")" : rest.name;
    return { selected: true, label: label, restaurantId: String(rest.id) };
  }

  // ---------- 필터링 ----------
  function getFilteredStudents() {
    const selectedSlot = getSelectedTimeSlot();
    const myFoods = getMyPreferredFoods();

    const filtered = studentList.filter(function (student) {
      if (state.food === MY_FOOD_FILTER) {
        if (myFoods.length > 0 && myFoods.indexOf(student.food) === -1) {
          return false;
        }
      } else if (state.food !== "전체" && student.food !== state.food) {
        return false;
      }
      if (selectedSlot) {
        const stuSlots = Array.isArray(student.free) ? student.free : [];
        const matched = stuSlots.some(function (slot) {
          return isSlotOverlapping(selectedSlot, slot);
        });
        if (!matched) return false;
      }
      return true;
    });

    // 내 공강과 겹치는 학생을 위쪽에 먼저 보여 줘요
    return filtered.slice().sort(function (a, b) {
      const aOverlap = hasOverlapWithMe(a) ? 1 : 0;
      const bOverlap = hasOverlapWithMe(b) ? 1 : 0;
      return bOverlap - aOverlap;
    });
  }

  // ---------- 렌더링: 필터 ----------
  function renderFoodChips() {
    const categories = getFoodCategories();
    const myFoods = getMyPreferredFoods();

    if (state.food === MY_FOOD_FILTER && myFoods.length === 0) {
      state.food = "전체";
    }

    const chips = [];
    const isAllSelected = state.food === "전체";
    chips.push(
      '<button type="button" class="chip' + (isAllSelected ? " selected" : "") + '"' +
      ' data-food="전체"' +
      ' aria-pressed="' + (isAllSelected ? "true" : "false") + '">' +
      "전체" +
      "</button>"
    );

    if (myFoods.length > 0) {
      const isMyFoodSelected = state.food === MY_FOOD_FILTER;
      chips.push(
        '<button type="button" class="chip chip-my-food' + (isMyFoodSelected ? " selected" : "") + '"' +
        ' data-food="' + MY_FOOD_FILTER + '"' +
        ' aria-pressed="' + (isMyFoodSelected ? "true" : "false") + '">' +
        '<i class="fa-solid fa-heart" aria-hidden="true"></i>' +
        "내 선호" +
        "</button>"
      );
    }

    categories.forEach(function (category) {
      if (category === "전체") return;
      const isSelected = state.food === category;
      chips.push(
        '<button type="button" class="chip' + (isSelected ? " selected" : "") + '"' +
        ' data-food="' + escapeHtml(category) + '"' +
        ' aria-pressed="' + (isSelected ? "true" : "false") + '">' +
        escapeHtml(category) +
        "</button>"
      );
    });

    dom.foodChips.innerHTML = chips.join("");

    if (myFoods.length > 0) {
      dom.myFoodHint.textContent = "내 선호: " + myFoods.join(", ");
    } else {
      dom.myFoodHint.textContent = "";
    }
  }

  function renderTimeChips() {
    const mySlots = getMyFreeSlots();
    const chips = [];

    const isAllSelected = state.timeIndex === -1;
    chips.push(
      '<button type="button" class="chip' + (isAllSelected ? " selected" : "") + '"' +
      ' data-time-index="-1"' +
      ' aria-pressed="' + (isAllSelected ? "true" : "false") + '">' +
      "전체 시간" +
      "</button>"
    );

    mySlots.forEach(function (slot, idx) {
      const isSelected = state.timeIndex === idx;
      chips.push(
        '<button type="button" class="chip' + (isSelected ? " selected" : "") + '"' +
        ' data-time-index="' + idx + '"' +
        ' aria-pressed="' + (isSelected ? "true" : "false") + '">' +
        escapeHtml(formatSlot(slot)) +
        "</button>"
      );
    });

    dom.timeChips.innerHTML = chips.join("");
    if (mySlots.length === 0) {
      dom.myTimeHint.textContent = "마이 페이지에서 공강을 등록해 보세요";
    } else {
      dom.myTimeHint.textContent = currentMe.nick ? currentMe.nick + "님 설정 공강" : "설정된 공강";
    }
  }

  function renderPlaceOptions() {
    const options = ['<option value="">상관없어요 (만나서 정할게요)</option>'];

    restaurantList.forEach(function (rest) {
      const label = rest.location ? rest.name + " · " + rest.location : rest.name;
      options.push(
        '<option value="' + escapeHtml(rest.id) + '">' + escapeHtml(label) + "</option>"
      );
    });

    options.push('<option value="custom">직접 입력할게요</option>');
    dom.placeSelect.innerHTML = options.join("");
  }

  function syncPlaceUI() {
    dom.placeSelect.value = state.placeValue;
    const isCustom = state.placeValue === "custom";
    dom.customPlaceWrap.hidden = !isCustom;
    if (isCustom) {
      dom.placeCustomInput.value = state.customPlace;
    }

    const placeInfo = getPlaceDisplayInfo();
    if (state.prefilledFromRestaurant && placeInfo.selected) {
      dom.placePrefillName.textContent = "식당에서 선택됨: " + placeInfo.label;
      dom.placePrefillBanner.hidden = false;
    } else {
      dom.placePrefillBanner.hidden = true;
    }
  }

  // ---------- 렌더링: 학생 목록 ----------
  function renderMateList() {
    const list = getFilteredStudents();

    // 선택돼 있던 학생이 필터 결과에서 빠졌거나 이미 신청됨 상태면 선택 해제
    const stillVisible = list.some(function (s) {
      return s.id === state.selectedStudentId && !state.requestedIds.has(s.id);
    });
    if (!stillVisible) {
      state.selectedStudentId = null;
    }

    dom.resultCount.textContent = list.length + "명";

    if (list.length === 0) {
      dom.mateList.innerHTML = "";
      dom.mateEmpty.hidden = false;
      updateCtaBar(list);
      return;
    }

    dom.mateEmpty.hidden = true;

    dom.mateList.innerHTML = list.map(function (student) {
      const isRequested = state.requestedIds.has(student.id);
      const isSelected = !isRequested && student.id === state.selectedStudentId;
      const overlap = hasOverlapWithMe(student);
      const freeText = Array.isArray(student.free) && student.free.length > 0
        ? student.free.map(formatSlot).join(" · ")
        : "공강 시간 미정";

      const majorGradeParts = [];
      if (student.major) majorGradeParts.push(student.major);
      if (student.grade) majorGradeParts.push(student.grade + "학년");
      const subInfo = majorGradeParts.join(" ") || "같은 학교 학우";

      const avatarInner = student.photo
        ? '<img src="' + escapeHtml(student.photo) + '" alt="' + escapeHtml(student.nick) + ' 프로필" data-avatar-img="true">'
        : '<i class="fa-solid fa-user" aria-hidden="true"></i>';

      return (
        '<button type="button" class="mate-card card' +
        (isSelected ? " selected" : "") +
        (isRequested ? " requested" : "") + '"' +
        ' role="radio" aria-checked="' + (isSelected ? "true" : "false") + '"' +
        (isRequested ? ' disabled aria-disabled="true"' : "") +
        ' data-student-id="' + escapeHtml(student.id) + '">' +
          '<span class="mate-avatar">' + avatarInner + "</span>" +
          '<div class="mate-card-body">' +
            '<div class="mate-card-top">' +
              '<div class="mate-identity">' +
                '<div class="mate-name-row">' +
                  '<strong class="card-title">' + escapeHtml(student.nick) + "</strong>" +
                  (overlap ? '<span class="overlap-badge">공강 겹침</span>' : "") +
                  (isRequested ? '<span class="badge badge-requested">신청됨</span>' : "") +
                "</div>" +
                '<span class="caption">' + escapeHtml(subInfo) + "</span>" +
              "</div>" +
              '<span class="mate-select-indicator" aria-hidden="true">' +
                '<i class="fa-solid fa-check"></i>' +
              "</span>" +
            "</div>" +
            '<div class="mate-meta">' +
              '<span class="meta-pill meta-pill-time">' +
                '<i class="fa-regular fa-clock" aria-hidden="true"></i>' +
                escapeHtml(freeText) +
              "</span>" +
              '<span class="meta-pill meta-pill-food">' +
                '<i class="fa-solid fa-utensils" aria-hidden="true"></i>' +
                escapeHtml(student.food || "음식 무관") +
              "</span>" +
            "</div>" +
          "</div>" +
        "</button>"
      );
    }).join("");

    // 이미지 로딩 실패 시 깨진 아이콘 대신 기본 아이콘으로 대체
    dom.mateList.querySelectorAll("img[data-avatar-img]").forEach(function (img) {
      img.addEventListener("error", function () {
        const parent = img.parentElement;
        if (parent) {
          parent.innerHTML = '<i class="fa-solid fa-user" aria-hidden="true"></i>';
        }
      });
    });

    updateCtaBar(list);
  }

  // ---------- 하단 매칭 하기 바 업데이트 ----------
  function updateCtaBar(filteredList) {
    const placeInfo = getPlaceDisplayInfo();
    const selectedSlot = getSelectedTimeSlot();

    if (filteredList.length === 0) {
      dom.btnMatch.disabled = true;
      dom.btnMatchIcon.className = "fa-solid fa-shuffle";
      dom.btnMatchLabel.textContent = "빠른 매칭(랜덤)";
      dom.ctaSummaryText.textContent = "조건에 맞는 메이트가 없어요. 필터를 조정해 보세요.";
      return;
    }

    const availableList = filteredList.filter(function (s) {
      return !state.requestedIds.has(s.id);
    });

    if (availableList.length === 0) {
      dom.btnMatch.disabled = true;
      dom.btnMatchIcon.className = "fa-regular fa-circle-check";
      dom.btnMatchLabel.textContent = "모두 신청 완료";
      dom.ctaSummaryText.textContent = "조건에 맞는 메이트에게 모두 매칭을 신청했어요.";
      return;
    }

    dom.btnMatch.disabled = false;

    const chosen = availableList.find(function (s) { return s.id === state.selectedStudentId; });
    if (chosen) {
      const parts = [chosen.nick + "님 선택됨"];
      if (selectedSlot) parts.push(formatSlot(selectedSlot));
      if (placeInfo.selected) parts.push(placeInfo.label);
      dom.ctaSummaryText.textContent = parts.join(" · ");
      dom.btnMatchIcon.className = "fa-solid fa-user-group";
      dom.btnMatchLabel.textContent = chosen.nick + "님과 매칭 하기";
    } else {
      const parts = ["조건에 맞는 메이트 " + availableList.length + "명 중 랜덤 매칭"];
      if (state.food === MY_FOOD_FILTER) {
        parts.push("내 선호(" + getMyPreferredFoods().join("·") + ")");
      } else if (state.food !== "전체") {
        parts.push(state.food);
      }
      if (selectedSlot) parts.push(formatSlot(selectedSlot));
      if (placeInfo.selected) parts.push(placeInfo.label);
      dom.ctaSummaryText.textContent = parts.join(" · ");
      dom.btnMatchIcon.className = "fa-solid fa-shuffle";
      dom.btnMatchLabel.textContent = "빠른 매칭(랜덤)";
    }
  }

  // ---------- 매칭 모달 ----------
  function pickMatchTarget() {
    const list = getFilteredStudents();
    if (list.length === 0) return null;

    if (state.selectedStudentId !== null) {
      const explicit = list.find(function (s) {
        return s.id === state.selectedStudentId && !state.requestedIds.has(s.id);
      });
      if (explicit) return explicit;
    }

    // 아직 신청하지 않은 메이트 중에서만 랜덤으로 한 명을 골라요
    const unrequested = list.filter(function (s) { return !state.requestedIds.has(s.id); });
    if (unrequested.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * unrequested.length);
    return unrequested[randomIndex];
  }

  function getMatchTimeLabel(student) {
    const selectedSlot = getSelectedTimeSlot();
    if (selectedSlot) return formatSlot(selectedSlot);

    const mySlots = getMyFreeSlots();
    const stuSlots = Array.isArray(student.free) ? student.free : [];
    for (let i = 0; i < mySlots.length; i += 1) {
      for (let j = 0; j < stuSlots.length; j += 1) {
        if (isSlotOverlapping(mySlots[i], stuSlots[j])) {
          return formatSlot(mySlots[i]);
        }
      }
    }
    return stuSlots.length > 0 ? formatSlot(stuSlots[0]) : "시간 협의";
  }

  function buildSummaryHtml(student) {
    const placeInfo = getPlaceDisplayInfo();
    const timeLabel = getMatchTimeLabel(student);
    const foodLabel = state.food !== "전체" && state.food !== MY_FOOD_FILTER ? state.food : (student.food || "함께 정하기");
    const majorGrade = [student.major, student.grade ? student.grade + "학년" : ""].filter(Boolean).join(" ");

    const rows = [
      { key: "메이트", val: student.nick + (majorGrade ? " (" + majorGrade + ")" : "") },
      { key: "식사 종류", val: foodLabel },
      { key: "공강 시간", val: timeLabel },
      { key: "장소", val: placeInfo.label }
    ];

    return rows.map(function (row) {
      return (
        '<div class="summary-row">' +
          '<span class="summary-key">' + escapeHtml(row.key) + "</span>" +
          '<span class="summary-val">' + escapeHtml(row.val) + "</span>" +
        "</div>"
      );
    }).join("");
  }

  function showConfirmStep(target, isRandomPick) {
    state.pendingMatchStudent = target;

    dom.modalConfirmBadge.textContent = isRandomPick ? "빠른 매칭(랜덤)" : "매칭 신청 확인";
    dom.modalTitle.textContent = target.nick + "님께 매칭을 신청할까요?";
    dom.modalSubtitle.textContent = isRandomPick
      ? "함께 먹을 메이트 중 랜덤으로 한 명을 찾았어요."
      : "선택한 조건으로 함께 식사할 메이트에게 신청을 보내요.";
    dom.modalSummaryBox.innerHTML = buildSummaryHtml(target);

    dom.matchStage.classList.remove("is-finding", "is-loading", "is-matched");
    dom.modalStepConfirm.hidden = false;
    dom.modalStepLoading.hidden = true;
    dom.modalStepDone.hidden = true;
    dom.matchModal.hidden = false;
  }

  function openConfirmModal() {
    if (state.isLoadingMatch) return;
    const target = pickMatchTarget();
    if (!target) return;

    clearMatchingTimers();
    const isRandomPick = state.selectedStudentId === null;

    if (!isRandomPick) {
      state.isLoadingMatch = false;
      showConfirmStep(target, false);
      return;
    }

    // 빠른 매칭(랜덤): 왼쪽에서 사람이 다가오는 탐색 애니메이션 먼저 재생
    state.isLoadingMatch = true;
    state.pendingMatchStudent = target;

    dom.modalStepConfirm.hidden = true;
    dom.modalStepDone.hidden = true;
    dom.modalStepLoading.hidden = false;
    dom.matchModal.hidden = false;

    dom.matchStage.classList.remove("is-finding", "is-loading", "is-matched");
    void dom.matchStage.offsetWidth;
    dom.matchStage.classList.add("is-finding");

    let dotCount = 1;
    dom.loadingStatusLabel.textContent = "메이트 찾는중";
    dom.loadingDots.textContent = ".";
    dom.loadingStatusSub.textContent = "조건에 맞는 메이트를 랜덤으로 찾고 있어요.";

    dotTimer = setInterval(function () {
      dotCount = (dotCount % 3) + 1;
      dom.loadingDots.textContent = ".".repeat(dotCount);
    }, 320);

    matchTimer = setTimeout(function () {
      clearMatchingTimers();
      state.isLoadingMatch = false;
      showConfirmStep(target, true);
    }, 1400);
  }

  function startMatchingAnimation() {
    const target = state.pendingMatchStudent;
    if (!target || state.isLoadingMatch) return;

    clearMatchingTimers();
    state.isLoadingMatch = true;

    dom.modalStepConfirm.hidden = true;
    dom.modalStepDone.hidden = true;
    dom.modalStepLoading.hidden = false;

    // 로딩 애니메이션 초기화 및 시작
    dom.matchStage.classList.remove("is-finding", "is-loading", "is-matched");
    void dom.matchStage.offsetWidth;
    dom.matchStage.classList.add("is-loading");

    let dotCount = 1;
    dom.loadingStatusLabel.textContent = "매칭중";
    dom.loadingDots.textContent = ".";
    dom.loadingStatusSub.textContent = target.nick + "님과 연결하고 있어요.";

    dotTimer = setInterval(function () {
      dotCount = (dotCount % 3) + 1;
      dom.loadingDots.textContent = ".".repeat(dotCount);
    }, 320);

    // 1.6초 로딩 후 매칭 성공 연출(느낌표 + 점프)
    matchTimer = setTimeout(function () {
      if (dotTimer) {
        clearInterval(dotTimer);
        dotTimer = null;
      }

      dom.matchStage.classList.remove("is-loading");
      void dom.matchStage.offsetWidth;
      dom.matchStage.classList.add("is-matched");

      dom.loadingStatusLabel.textContent = "매칭 성공!";
      dom.loadingDots.textContent = "";
      dom.loadingStatusSub.textContent = target.nick + "님과 함께 식사하게 됐어요!";

      // 기뻐하는 점프 연출 후 신청 완료 화면으로 전환
      doneTimer = setTimeout(function () {
        state.isLoadingMatch = false;
        completeMatch();
      }, 900);
    }, 1600);
  }

  function completeMatch() {
    const target = state.pendingMatchStudent;
    if (!target) return;

    state.requestedIds.add(target.id);
    state.selectedStudentId = null;

    const placeInfo = getPlaceDisplayInfo();
    const timeLabel = getMatchTimeLabel(target);
    const foodLabel = state.food !== "전체" && state.food !== MY_FOOD_FILTER ? state.food : (target.food || "");

    const matchRecord = {
      id: "req-" + Date.now(),
      studentId: target.id,
      studentNick: target.nick,
      studentMajor: target.major || "",
      time: timeLabel || "시간 협의",
      food: foodLabel,
      restaurantId: placeInfo.restaurantId ? Number(placeInfo.restaurantId) : null,
      place: placeInfo.label || "미정 (만나서 정하기)",
      status: "신청됨"
    };
    saveMatchRecord(matchRecord);

    // 화면 사이 값 전달은 URL 쿼리로 (AI_GUIDE.md)
    const params = new URLSearchParams();
    params.set("matched", String(target.id));
    params.set("reqId", matchRecord.id);
    if (foodLabel) params.set("food", foodLabel);
    if (timeLabel) params.set("time", timeLabel);
    if (placeInfo.restaurantId) {
      params.set("restaurant", placeInfo.restaurantId);
    } else if (placeInfo.selected) {
      params.set("place", placeInfo.label);
    }

    const mypageHref = "mypage.html?" + params.toString();

    dom.doneMessage.textContent = target.nick + "님께 매칭 신청을 보냈어요. 마이 페이지에서 내역을 확인할 수 있어요.";
    dom.doneSummaryBox.innerHTML = buildSummaryHtml(target);
    dom.btnGoMypage.href = mypageHref;

    // localStorage가 제한된 환경에서 하단 마이 탭을 눌러도 최신 신청이 연동되도록 보강
    const mypageTab = document.querySelector('.tabbar a[href^="mypage.html"]');
    if (mypageTab) {
      mypageTab.href = mypageHref;
    }

    dom.modalStepConfirm.hidden = true;
    dom.modalStepLoading.hidden = true;
    dom.modalStepDone.hidden = false;

    renderMateList();
  }

  function closeModal() {
    if (state.isLoadingMatch) return;
    clearMatchingTimers();
    dom.matchStage.classList.remove("is-finding", "is-loading", "is-matched");
    dom.matchModal.hidden = true;
    state.pendingMatchStudent = null;
  }

  // ---------- URL 쿼리 처리 (식당 페이지 → mate.html?restaurant=id) ----------
  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const restaurantParam = params.get("restaurant");
    if (!restaurantParam) return;

    const matchedRest = restaurantList.find(function (r) {
      return String(r.id) === restaurantParam || r.name === restaurantParam;
    });

    if (matchedRest) {
      state.placeValue = String(matchedRest.id);
      state.prefilledFromRestaurant = true;
    } else {
      state.placeValue = "custom";
      state.customPlace = restaurantParam;
      state.prefilledFromRestaurant = true;
    }
  }

  // ---------- 필터 초기화 ----------
  function resetAllFilters() {
    state.food = "전체";
    state.timeIndex = -1;
    state.placeValue = "";
    state.customPlace = "";
    state.prefilledFromRestaurant = false;
    state.selectedStudentId = null;

    renderFoodChips();
    renderTimeChips();
    syncPlaceUI();
    renderMateList();
  }

  // ---------- 이벤트 바인딩 ----------
  function bindEvents() {
    // 식사 종류 칩 클릭
    dom.foodChips.addEventListener("click", function (event) {
      const chip = event.target.closest("button[data-food]");
      if (!chip) return;
      const clickedFood = chip.dataset.food;
      state.food = state.food === clickedFood && clickedFood !== "전체" ? "전체" : clickedFood;
      renderFoodChips();
      renderMateList();
    });

    // 공강 시간 칩 클릭
    dom.timeChips.addEventListener("click", function (event) {
      const chip = event.target.closest("button[data-time-index]");
      if (!chip) return;
      const idx = parseInt(chip.dataset.timeIndex, 10);
      state.timeIndex = state.timeIndex === idx && idx !== -1 ? -1 : idx;
      renderTimeChips();
      renderMateList();
    });

    // 장소 드롭다운 변경
    dom.placeSelect.addEventListener("change", function () {
      state.placeValue = dom.placeSelect.value;
      state.prefilledFromRestaurant = false;
      syncPlaceUI();
      if (state.placeValue === "custom") {
        dom.placeCustomInput.focus();
      }
      updateCtaBar(getFilteredStudents());
    });

    // 장소 직접 입력
    dom.placeCustomInput.addEventListener("input", function () {
      state.customPlace = dom.placeCustomInput.value;
      updateCtaBar(getFilteredStudents());
    });

    // 식당에서 채워진 장소 지우기
    dom.btnClearPlace.addEventListener("click", function () {
      state.placeValue = "";
      state.customPlace = "";
      state.prefilledFromRestaurant = false;
      syncPlaceUI();
      updateCtaBar(getFilteredStudents());
    });

    // 필터 초기화 버튼
    dom.btnResetFilter.addEventListener("click", resetAllFilters);
    dom.btnEmptyReset.addEventListener("click", resetAllFilters);

    // 학생 카드 선택 토글 (이미 신청한 메이트는 제외)
    dom.mateList.addEventListener("click", function (event) {
      const card = event.target.closest("button[data-student-id]");
      if (!card) return;
      const id = parseInt(card.dataset.studentId, 10);
      if (state.requestedIds.has(id)) return;
      state.selectedStudentId = state.selectedStudentId === id ? null : id;
      renderMateList();
    });

    // 하단 매칭 하기 버튼
    dom.btnMatch.addEventListener("click", openConfirmModal);

    // 모달 버튼들
    dom.btnConfirmMatch.addEventListener("click", startMatchingAnimation);
    dom.btnCancelMatch.addEventListener("click", closeModal);
    dom.btnModalClose.addEventListener("click", closeModal);
    dom.btnKeepBrowsing.addEventListener("click", closeModal);

    // 모달 바깥 영역 클릭 / ESC 닫기
    dom.matchModal.addEventListener("click", function (event) {
      if (event.target === dom.matchModal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !dom.matchModal.hidden) {
        closeModal();
      }
    });

    function syncFromMyPage() {
      currentMe = loadSyncedMe();
      syncRequestedIds();
      if (state.food === MY_FOOD_FILTER && getMyPreferredFoods().length === 0) {
        state.food = "전체";
      }
      const mySlots = getMyFreeSlots();
      if (state.timeIndex >= mySlots.length) {
        state.timeIndex = -1;
      }
      renderFoodChips();
      renderTimeChips();
      renderMateList();
    }

    window.addEventListener("pageshow", function (event) {
      if (event.persisted) {
        syncFromMyPage();
      }
    });

    window.addEventListener("storage", function (event) {
      if (
        event.key === FREE_TIMES_STORAGE_KEY ||
        event.key === FOODS_STORAGE_KEY ||
        event.key === PROFILE_STORAGE_KEY ||
        event.key === MATCH_STORAGE_KEY ||
        event.key === CANCELLED_DEFAULT_KEY
      ) {
        syncFromMyPage();
      }
    });
  }

  // ---------- 초기화 ----------
  document.addEventListener("DOMContentLoaded", function () {
    dom = {
      foodChips: document.getElementById("food-chips"),
      myFoodHint: document.getElementById("my-food-hint"),
      timeChips: document.getElementById("time-chips"),
      myTimeHint: document.getElementById("my-time-hint"),
      placeSelect: document.getElementById("place-select"),
      customPlaceWrap: document.getElementById("custom-place-wrap"),
      placeCustomInput: document.getElementById("place-custom-input"),
      placePrefillBanner: document.getElementById("place-prefill-banner"),
      placePrefillName: document.getElementById("place-prefill-name"),
      btnClearPlace: document.getElementById("btn-clear-place"),
      btnResetFilter: document.getElementById("btn-reset-filter"),
      btnEmptyReset: document.getElementById("btn-empty-reset"),
      resultCount: document.getElementById("result-count"),
      mateList: document.getElementById("mate-list"),
      mateEmpty: document.getElementById("mate-empty"),
      ctaSummaryText: document.getElementById("cta-summary-text"),
      btnMatch: document.getElementById("btn-match"),
      btnMatchIcon: document.getElementById("btn-match-icon"),
      btnMatchLabel: document.getElementById("btn-match-label"),
      matchModal: document.getElementById("match-modal"),
      modalStepConfirm: document.getElementById("modal-step-confirm"),
      modalStepLoading: document.getElementById("modal-step-loading"),
      modalStepDone: document.getElementById("modal-step-done"),
      modalConfirmBadge: document.getElementById("modal-confirm-badge"),
      modalTitle: document.getElementById("modal-title"),
      modalSubtitle: document.getElementById("modal-subtitle"),
      modalSummaryBox: document.getElementById("modal-summary-box"),
      matchStage: document.getElementById("match-stage"),
      loadingStatusLabel: document.getElementById("loading-status-label"),
      loadingDots: document.getElementById("loading-dots"),
      loadingStatusSub: document.getElementById("loading-status-sub"),
      doneMessage: document.getElementById("done-message"),
      doneSummaryBox: document.getElementById("done-summary-box"),
      btnConfirmMatch: document.getElementById("btn-confirm-match"),
      btnCancelMatch: document.getElementById("btn-cancel-match"),
      btnModalClose: document.getElementById("btn-modal-close"),
      btnGoMypage: document.getElementById("btn-go-mypage"),
      btnKeepBrowsing: document.getElementById("btn-keep-browsing")
    };

    syncRequestedIds();

    renderPlaceOptions();
    applyUrlParams();
    renderFoodChips();
    renderTimeChips();
    syncPlaceUI();
    renderMateList();
    bindEvents();
  });
})();
