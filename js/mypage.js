/* js/mypage.js — 마이페이지 인터랙션 (담당: 이준모) */

document.addEventListener('DOMContentLoaded', () => {
  const MATCH_STORAGE_KEY = 'soonhanmat-matches';
  const CANCELLED_DEFAULT_KEY = 'soonhanmat-cancelled-defaults';
  const VERIFY_STORAGE_KEY = 'soonhanmat-verified';
  const FREE_TIMES_STORAGE_KEY = 'soonhanmat-free-times';
  const FOODS_STORAGE_KEY = 'soonhanmat-foods';
  const PROFILE_STORAGE_KEY = 'soonhanmat-profile';
  const NOTI_STORAGE_KEY = 'soonhanmat-noti';
  const SCH_EMAIL_REGEX = /^[^\s@]+@sch\.ac\.kr$/i;

  const studentList = typeof students !== 'undefined' && Array.isArray(students) ? students : [];
  const restaurantList = typeof restaurants !== 'undefined' && Array.isArray(restaurants) ? restaurants : [];
  const defaultMatches = typeof matches !== 'undefined' && Array.isArray(matches) ? matches : [];
  const defaultNickname = typeof me !== 'undefined' && me && me.nick ? me.nick : '김순대';
  const defaultFood = typeof me !== 'undefined' && me && me.food ? me.food : '한식';

  const state = {
    profile: {
      nickname: defaultNickname,
      dept: '컴퓨터소프트웨어공학과',
      studentId: '23학번',
      bio: '공강 시간에 같이 점심 먹을 학우분 찾아요! 매운 거 잘 못 먹는 순한맛 파예요.'
    },
    freeTimes: [
      { id: 1, day: '화요일', slot: '12:00~13:30 (점심)' },
      { id: 2, day: '목요일', slot: '12:00~13:30 (점심)' }
    ],
    foods: [
      { id: 'korean', label: '한식', selected: defaultFood === '한식' },
      { id: 'chinese', label: '중식', selected: defaultFood === '중식' },
      { id: 'japanese', label: '일식', selected: defaultFood === '일식' },
      { id: 'western', label: '양식', selected: defaultFood === '양식' },
      { id: 'snack', label: '분식', selected: defaultFood === '분식' },
      { id: 'vietnam', label: '베트남', selected: defaultFood === '베트남' },
      { id: 'cafe', label: '카페/디저트', selected: false },
      { id: 'fastfood', label: '패스트푸드', selected: false }
    ],
    noti: { match: true, chat: true, marketing: false }
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  const toastEl = document.getElementById('toast');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2000);
  }

  // ---------- 저장소 유틸 (file:// 차단 환경에서도 메모리 상태 유지) ----------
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

  function saveMatches(list) {
    try {
      localStorage.setItem(MATCH_STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
      return false;
    }
  }

  function loadCancelledDefaultIds() {
    try {
      const raw = localStorage.getItem(CANCELLED_DEFAULT_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCancelledDefaultIds(idSet) {
    try {
      localStorage.setItem(CANCELLED_DEFAULT_KEY, JSON.stringify(Array.from(idSet)));
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
    }
  }

  function loadVerifiedEmail() {
    try {
      return localStorage.getItem(VERIFY_STORAGE_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function saveVerifiedEmail(email) {
    try {
      localStorage.setItem(VERIFY_STORAGE_KEY, email);
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
    }
  }

  function loadSavedFreeTimes() {
    try {
      const raw = localStorage.getItem(FREE_TIMES_STORAGE_KEY);
      if (raw === null) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveFreeTimes(list) {
    try {
      localStorage.setItem(FREE_TIMES_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
    }
  }

  function loadSavedFoods() {
    try {
      const raw = localStorage.getItem(FOODS_STORAGE_KEY);
      if (raw === null) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveFoods(foods) {
    try {
      const selectedLabels = foods.filter((f) => f.selected).map((f) => f.label);
      localStorage.setItem(FOODS_STORAGE_KEY, JSON.stringify(selectedLabels));
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
    }
  }

  function loadSavedProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
    }
  }

  function loadSavedNoti() {
    try {
      const raw = localStorage.getItem(NOTI_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveNoti(noti) {
    try {
      localStorage.setItem(NOTI_STORAGE_KEY, JSON.stringify(noti));
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
    }
  }

  // 저장된 마이페이지 설정 불러오기
  const savedFreeTimes = loadSavedFreeTimes();
  if (savedFreeTimes !== null) {
    state.freeTimes = savedFreeTimes;
  }

  const savedFoodLabels = loadSavedFoods();
  if (savedFoodLabels !== null) {
    state.foods.forEach((food) => {
      food.selected = savedFoodLabels.includes(food.label);
    });
  }

  const savedProfile = loadSavedProfile();
  if (savedProfile) {
    state.profile = { ...state.profile, ...savedProfile };
  }

  const savedNoti = loadSavedNoti();
  if (savedNoti) {
    state.noti = { ...state.noti, ...savedNoti };
  }

  // ---------- 1. 매칭 신청 내역 연동 & 취소 ----------
  function findStudentById(id) {
    return studentList.find((s) => String(s.id) === String(id)) || null;
  }

  function findRestaurantById(id) {
    return restaurantList.find((r) => String(r.id) === String(id)) || null;
  }

  function getMatchFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const matchedId = params.get('matched');
    if (!matchedId) return null;

    const student = findStudentById(matchedId);
    const restaurantParam = params.get('restaurant');
    const restaurant = restaurantParam ? findRestaurantById(restaurantParam) : null;
    const placeParam = params.get('place');
    const timeParam = params.get('time');
    const foodParam = params.get('food');
    const reqId = params.get('reqId') || '';

    let placeLabel = '미정 (만나서 정하기)';
    if (restaurant) {
      placeLabel = restaurant.name;
    } else if (placeParam) {
      placeLabel = placeParam;
    }

    return {
      id: reqId || 'url-' + matchedId + '-' + (timeParam || '') + '-' + placeLabel,
      studentId: Number(matchedId),
      studentNick: student ? student.nick : '메이트 #' + matchedId,
      studentMajor: student ? student.major : '',
      time: timeParam || '시간 협의',
      food: foodParam || (student ? student.food : ''),
      restaurantId: restaurant ? restaurant.id : null,
      place: placeLabel,
      status: '신청됨'
    };
  }

  function getStatusBadgeClass(status) {
    if (status === '매칭 완료' || status === '매칭 성사') return 'matched';
    if (status === '신청됨' || status === '수락 대기') return 'pending';
    if (status === '취소') return 'cancelled';
    return 'done';
  }

  const savedMatches = loadSavedMatches();
  const urlMatch = getMatchFromUrl();
  if (urlMatch) {
    const exists = savedMatches.some((item) => item && item.id === urlMatch.id);
    let persisted = exists;
    if (!exists) {
      savedMatches.unshift(urlMatch);
      persisted = saveMatches(savedMatches);
    }
    if (persisted) {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
      } catch (e) {
        // URL 정리가 막혀 있어도 그대로 동작해요.
      }
    }
  }
  const cancelledDefaultIds = new Set(loadCancelledDefaultIds());

  function buildDisplayRecord(item, source) {
    const student = findStudentById(item.studentId);
    const restaurant = item.restaurantId != null ? findRestaurantById(item.restaurantId) : null;

    const partnerNick = (student && student.nick) || item.studentNick || '알 수 없음';
    const partnerMajor = (student && student.major) || item.studentMajor || '';

    const timeText = [item.date, item.time].filter(Boolean).join(' ');
    const placeText = (restaurant && restaurant.name) || item.place || '미정 (만나서 정하기)';
    const metaText = [timeText, placeText].filter(Boolean).join(' · ');

    let statusText = item.status || '신청됨';
    if (source === 'default' && cancelledDefaultIds.has(String(item.id))) {
      statusText = '취소';
    }

    return {
      source,
      itemId: String(item.id),
      partnerNick,
      partnerMajor,
      metaText,
      statusText,
      badgeClass: getStatusBadgeClass(statusText),
      canCancel: statusText !== '취소'
    };
  }

  const historyListEl = document.getElementById('historyList');

  function renderMatchHistory() {
    if (!historyListEl) return;

    const combined = [
      ...savedMatches.map((item) => buildDisplayRecord(item, 'saved')),
      ...defaultMatches.map((item) => buildDisplayRecord(item, 'default'))
    ];

    if (combined.length === 0) {
      historyListEl.innerHTML =
        '<div class="history-empty card"><p class="caption">아직 매칭 신청 내역이 없어요.</p></div>';
      return;
    }

    historyListEl.innerHTML = combined
      .map(
        (item) =>
          '<article class="history-card">' +
            '<div class="history-info">' +
              '<div class="history-top">' +
                '<h3 class="history-partner">' + escapeHtml(item.partnerNick) + '</h3>' +
                (item.partnerMajor
                  ? '<span class="caption">· ' + escapeHtml(item.partnerMajor) + '</span>'
                  : '') +
              '</div>' +
              '<p class="history-meta">' + escapeHtml(item.metaText) + '</p>' +
            '</div>' +
            '<div class="history-actions">' +
              '<span class="status-badge ' + escapeHtml(item.badgeClass) + '">' +
                escapeHtml(item.statusText) +
              '</span>' +
              (item.canCancel
                ? '<button type="button" class="history-cancel-btn" data-source="' +
                  escapeHtml(item.source) +
                  '" data-match-id="' +
                  escapeHtml(item.itemId) +
                  '"><span class="history-cancel-pill">취소</span></button>'
                : '') +
            '</div>' +
          '</article>'
      )
      .join('');
  }

  if (historyListEl) {
    historyListEl.addEventListener('click', (e) => {
      const cancelBtn = e.target.closest('.history-cancel-btn');
      if (!cancelBtn) return;

      const source = cancelBtn.dataset.source;
      const matchId = cancelBtn.dataset.matchId;

      if (source === 'saved') {
        const target = savedMatches.find((item) => item && String(item.id) === matchId);
        if (target) {
          target.status = '취소';
          saveMatches(savedMatches);
        }
      } else if (source === 'default') {
        cancelledDefaultIds.add(matchId);
        saveCancelledDefaultIds(cancelledDefaultIds);
      }

      renderMatchHistory();
      showToast('매칭 신청이 취소되었어요.');
    });
  }

  renderMatchHistory();

  // ---------- 2. 프로필 렌더링 & 수정 모달 ----------
  const profileNameEl = document.getElementById('profileName');
  const profileDeptEl = document.getElementById('profileDept');
  const profileBioEl = document.getElementById('profileBio');

  const editModal = document.getElementById('editModal');
  const openEditBtn = document.getElementById('openEditModalBtn');
  const closeEditBtn = document.getElementById('closeEditModalBtn');
  const editForm = document.getElementById('profileEditForm');
  const inputNickname = document.getElementById('inputNickname');
  const inputDept = document.getElementById('inputDept');
  const inputStudentId = document.getElementById('inputStudentId');
  const inputBio = document.getElementById('inputBio');
  const bioCharCount = document.getElementById('bioCharCount');

  function renderProfile() {
    const { nickname, dept, studentId, bio } = state.profile;
    if (profileNameEl) profileNameEl.textContent = nickname;
    if (profileDeptEl) profileDeptEl.textContent = dept ? `${dept} · ${studentId}` : studentId;
    if (profileBioEl) profileBioEl.textContent = bio || '자기소개가 없어요.';
  }

  renderProfile();

  if (openEditBtn && editModal) {
    openEditBtn.addEventListener('click', () => {
      if (inputNickname) inputNickname.value = state.profile.nickname;
      if (inputDept) inputDept.value = state.profile.dept;
      if (inputStudentId) inputStudentId.value = state.profile.studentId;
      if (inputBio) inputBio.value = state.profile.bio;
      if (bioCharCount) bioCharCount.textContent = String(state.profile.bio.length);
      editModal.hidden = false;
    });
  }

  if (inputBio && bioCharCount) {
    inputBio.addEventListener('input', (e) => {
      bioCharCount.textContent = String(e.target.value.length);
    });
  }

  if (closeEditBtn && editModal) {
    closeEditBtn.addEventListener('click', () => {
      editModal.hidden = true;
    });
  }

  if (editForm && editModal) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nickname = inputNickname ? inputNickname.value.trim() : '';
      if (!nickname) {
        showToast('닉네임을 입력해 주세요.');
        return;
      }

      state.profile.nickname = nickname;
      state.profile.dept = inputDept ? inputDept.value.trim() : '';
      state.profile.studentId = inputStudentId ? inputStudentId.value : state.profile.studentId;
      state.profile.bio = inputBio ? inputBio.value.trim() : '';

      saveProfile(state.profile);
      renderProfile();
      editModal.hidden = true;
      showToast('프로필이 수정되었어요.');
    });
  }

  // ---------- 3. 재학생 인증 더미 모달 ----------
  const verifyModal = document.getElementById('verifyModal');
  const openVerifyBtn = document.getElementById('openVerifyModalBtn');
  const closeVerifyBtn = document.getElementById('closeVerifyModalBtn');
  const verifyBadge = document.getElementById('verifyBadge');
  const verifyBadgeLabel = document.getElementById('verifyBadgeLabel');
  const verifyStepForm = document.getElementById('verifyStepForm');
  const verifyStepDone = document.getElementById('verifyStepDone');
  const verifyEmailForm = document.getElementById('verifyEmailForm');
  const inputSchoolEmail = document.getElementById('inputSchoolEmail');
  const verifyErrorMsg = document.getElementById('verifyErrorMsg');
  const verifyDoneEmail = document.getElementById('verifyDoneEmail');
  const confirmVerifyDoneBtn = document.getElementById('confirmVerifyDoneBtn');

  const rawVerifiedEmail = loadVerifiedEmail().trim();
  let verifiedEmail = SCH_EMAIL_REGEX.test(rawVerifiedEmail) ? rawVerifiedEmail : '';

  function clearVerifyError() {
    if (verifyErrorMsg) {
      verifyErrorMsg.textContent = '';
      verifyErrorMsg.hidden = true;
    }
    if (inputSchoolEmail) {
      inputSchoolEmail.classList.remove('is-invalid');
    }
  }

  function showVerifyError(msg) {
    if (verifyErrorMsg) {
      verifyErrorMsg.textContent = msg;
      verifyErrorMsg.hidden = false;
    }
    if (inputSchoolEmail) {
      inputSchoolEmail.classList.add('is-invalid');
      inputSchoolEmail.focus();
    }
  }

  function updateVerifyBadge() {
    if (!verifyBadge || !verifyBadgeLabel) return;
    if (verifiedEmail) {
      verifyBadge.classList.remove('badge-requested');
      verifyBadge.classList.add('badge-matched');
      verifyBadgeLabel.textContent = '재학생 인증 완료';
    } else {
      verifyBadge.classList.remove('badge-matched');
      verifyBadge.classList.add('badge-requested');
      verifyBadgeLabel.textContent = '재학생 인증';
    }
  }

  updateVerifyBadge();

  if (openVerifyBtn && verifyModal) {
    openVerifyBtn.addEventListener('click', () => {
      clearVerifyError();
      if (verifiedEmail) {
        if (verifyStepForm) verifyStepForm.hidden = true;
        if (verifyStepDone) verifyStepDone.hidden = false;
        if (verifyDoneEmail) {
          verifyDoneEmail.textContent = verifiedEmail + ' 계정으로 인증되었어요.';
        }
      } else {
        if (verifyStepForm) verifyStepForm.hidden = false;
        if (verifyStepDone) verifyStepDone.hidden = true;
        if (inputSchoolEmail) inputSchoolEmail.value = '';
      }
      verifyModal.hidden = false;
      if (!verifiedEmail && inputSchoolEmail) {
        inputSchoolEmail.focus();
      }
    });
  }

  if (inputSchoolEmail) {
    inputSchoolEmail.addEventListener('input', clearVerifyError);
  }

  function closeVerifyModal() {
    if (verifyModal) verifyModal.hidden = true;
  }

  if (closeVerifyBtn) closeVerifyBtn.addEventListener('click', closeVerifyModal);
  if (confirmVerifyDoneBtn) confirmVerifyDoneBtn.addEventListener('click', closeVerifyModal);

  if (verifyEmailForm) {
    verifyEmailForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = inputSchoolEmail ? inputSchoolEmail.value.trim() : '';
      if (!email) {
        showVerifyError('학교 이메일(@sch.ac.kr)을 입력해 주세요.');
        return;
      }
      if (!SCH_EMAIL_REGEX.test(email)) {
        showVerifyError('순천향대학교 이메일(@sch.ac.kr)만 인증할 수 있어요.');
        return;
      }

      clearVerifyError();
      verifiedEmail = email;
      saveVerifiedEmail(email);
      updateVerifyBadge();

      if (verifyStepForm) verifyStepForm.hidden = true;
      if (verifyStepDone) verifyStepDone.hidden = false;
      if (verifyDoneEmail) {
        verifyDoneEmail.textContent = email + ' 계정으로 재학생 인증이 완료되었어요.';
      }
    });
  }

  // ---------- 4. 공강 시간 추가/삭제 ----------
  const freeTimeListEl = document.getElementById('freeTimeList');
  const freeTimeCountEl = document.getElementById('freeTimeCount');
  const daySelectEl = document.getElementById('daySelect');
  const timeSlotSelectEl = document.getElementById('timeSlotSelect');
  const addFreeTimeBtn = document.getElementById('addFreeTimeBtn');

  function renderFreeTimes() {
    if (freeTimeCountEl) {
      freeTimeCountEl.textContent = `총 ${state.freeTimes.length}개`;
    }
    if (!freeTimeListEl) return;

    if (!state.freeTimes.length) {
      freeTimeListEl.innerHTML = '<div class="empty-box">등록된 공강 시간이 없어요.</div>';
      return;
    }

    freeTimeListEl.innerHTML = state.freeTimes
      .map(
        (item) =>
          '<div class="time-item">' +
            '<div class="time-item-main">' +
              '<span class="time-day-badge">' + escapeHtml(item.day) + '</span>' +
              '<span>' + escapeHtml(item.slot) + '</span>' +
            '</div>' +
            '<button type="button" class="time-remove-btn" data-remove-free-id="' +
              escapeHtml(item.id) +
              '" aria-label="공강 시간 삭제">' +
              '<i class="fa-solid fa-xmark" aria-hidden="true"></i>' +
            '</button>' +
          '</div>'
      )
      .join('');
  }

  if (addFreeTimeBtn) {
    addFreeTimeBtn.addEventListener('click', () => {
      const day = daySelectEl ? daySelectEl.value : '월요일';
      const slot = timeSlotSelectEl ? timeSlotSelectEl.value : '12:00~13:30 (점심)';
      const duplicate = state.freeTimes.some((t) => t.day === day && t.slot === slot);
      if (duplicate) {
        showToast('이미 등록된 공강 시간이에요.');
        return;
      }

      state.freeTimes.push({ id: Date.now(), day, slot });
      saveFreeTimes(state.freeTimes);
      renderFreeTimes();
      showToast(`${day} 공강 시간이 추가되었어요.`);
    });
  }

  if (freeTimeListEl) {
    freeTimeListEl.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('button[data-remove-free-id]');
      if (!removeBtn) return;

      const targetId = removeBtn.dataset.removeFreeId;
      state.freeTimes = state.freeTimes.filter((item) => String(item.id) !== targetId);
      saveFreeTimes(state.freeTimes);
      renderFreeTimes();
      showToast('공강 시간이 삭제되었어요.');
    });
  }

  renderFreeTimes();

  // ---------- 5. 선호 음식 칩 토글 ----------
  const foodChipContainer = document.getElementById('foodChipContainer');
  const foodCountLabel = document.getElementById('foodCountLabel');

  function renderFoods() {
    const count = state.foods.filter((f) => f.selected).length;
    if (foodCountLabel) {
      foodCountLabel.textContent = `${count}개 선택됨`;
    }
    if (!foodChipContainer) return;

    foodChipContainer.innerHTML = state.foods
      .map(
        (food) =>
          '<button type="button" class="chip' + (food.selected ? ' selected' : '') + '"' +
            ' data-food-id="' + escapeHtml(food.id) + '"' +
            ' aria-pressed="' + (food.selected ? 'true' : 'false') + '">' +
            escapeHtml(food.label) +
          '</button>'
      )
      .join('');
  }

  if (foodChipContainer) {
    foodChipContainer.addEventListener('click', (e) => {
      const chip = e.target.closest('button[data-food-id]');
      if (!chip) return;

      const foodId = chip.dataset.foodId;
      const target = state.foods.find((f) => f.id === foodId);
      if (!target) return;

      target.selected = !target.selected;
      saveFoods(state.foods);
      renderFoods();
    });
  }

  renderFoods();

  // ---------- 6. 계정 및 앱 설정 (테마 연동, 알림/약관, 로그아웃) ----------
  const menuThemeDesc = document.getElementById('menuThemeDesc');
  const menuDarkModeBtn = document.getElementById('menuDarkModeBtn');

  function syncThemeDesc() {
    if (!menuThemeDesc) return;
    const isDark = document.documentElement.dataset.theme === 'dark';
    menuThemeDesc.textContent = isDark ? '현재 다크 모드 사용 중' : '현재 라이트 모드 사용 중';
  }

  syncThemeDesc();

  const themeObserver = new MutationObserver(syncThemeDesc);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  if (menuDarkModeBtn) {
    menuDarkModeBtn.addEventListener('click', () => {
      const commonToggleBtn = document.querySelector('.theme-toggle');
      if (commonToggleBtn) {
        commonToggleBtn.click();
      } else if (typeof applyTheme === 'function') {
        const isDark = document.documentElement.dataset.theme === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
      }
      syncThemeDesc();
      const isDarkNow = document.documentElement.dataset.theme === 'dark';
      showToast(isDarkNow ? '다크 모드로 전환되었어요.' : '라이트 모드로 전환되었어요.');
    });
  }

  // 부가 메뉴 모달 (알림 / 약관)
  const subViewModal = document.getElementById('subViewModal');
  const subViewTitle = document.getElementById('subViewTitle');
  const subViewBody = document.getElementById('subViewBody');
  const closeSubViewModalBtn = document.getElementById('closeSubViewModalBtn');
  const confirmSubViewBtn = document.getElementById('confirmSubViewBtn');

  function openSubView(type) {
    if (!subViewModal || !subViewTitle || !subViewBody) return;

    if (type === 'notification') {
      subViewTitle.textContent = '알림 설정';
      subViewBody.innerHTML =
        '<label class="sub-card sub-row">' +
          '<span>밥약 신청 알림</span>' +
          '<input type="checkbox" data-noti-key="match"' + (state.noti.match ? ' checked' : '') + '>' +
        '</label>' +
        '<label class="sub-card sub-row">' +
          '<span>매칭 결과 알림</span>' +
          '<input type="checkbox" data-noti-key="chat"' + (state.noti.chat ? ' checked' : '') + '>' +
        '</label>' +
        '<label class="sub-card sub-row">' +
          '<span>학식 및 식당 안내</span>' +
          '<input type="checkbox" data-noti-key="marketing"' + (state.noti.marketing ? ' checked' : '') + '>' +
        '</label>';
    } else {
      subViewTitle.textContent = '이용약관 및 처리방침';
      subViewBody.innerHTML =
        '<div class="sub-card">' +
          '<strong>제1조 (서비스 목적)</strong>' +
          '순한맛은 교내 학우들이 공강 시간에 식사 메이트를 찾을 수 있도록 돕는 프로토타입 서비스예요.' +
        '</div>' +
        '<div class="sub-card">' +
          '<strong>제2조 (개인정보 안내)</strong>' +
          '입력한 프로필과 공강 시간 정보는 화면 시연 용도로만 사용되며 외부 서버로 전송되지 않아요.' +
        '</div>';
    }

    subViewModal.hidden = false;
  }

  if (subViewBody) {
    subViewBody.addEventListener('change', (e) => {
      const input = e.target.closest('input[data-noti-key]');
      if (!input) return;
      const key = input.dataset.notiKey;
      if (key in state.noti) {
        state.noti[key] = input.checked;
        saveNoti(state.noti);
        showToast('알림 설정이 저장되었어요.');
      }
    });
  }

  document.querySelectorAll('.subview-trigger').forEach((btn) => {
    btn.addEventListener('click', () => openSubView(btn.dataset.subview));
  });

  function closeSubViewModal() {
    if (subViewModal) subViewModal.hidden = true;
  }

  if (closeSubViewModalBtn) closeSubViewModalBtn.addEventListener('click', closeSubViewModal);
  if (confirmSubViewBtn) confirmSubViewBtn.addEventListener('click', closeSubViewModal);

  // 로그아웃 확인 모달
  const logoutModal = document.getElementById('logoutModal');
  const openLogoutModalBtn = document.getElementById('openLogoutModalBtn');
  const closeLogoutModalBtn = document.getElementById('closeLogoutModalBtn');
  const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
  const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');

  if (openLogoutModalBtn && logoutModal) {
    openLogoutModalBtn.addEventListener('click', () => {
      logoutModal.hidden = false;
    });
  }

  function closeLogoutModal() {
    if (logoutModal) logoutModal.hidden = true;
  }

  if (closeLogoutModalBtn) closeLogoutModalBtn.addEventListener('click', closeLogoutModal);
  if (cancelLogoutBtn) cancelLogoutBtn.addEventListener('click', closeLogoutModal);
  if (confirmLogoutBtn) {
    confirmLogoutBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  // ---------- 7. 공통 모달 배경 클릭 & ESC 닫기 ----------
  [editModal, verifyModal, subViewModal, logoutModal].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.hidden = true;
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    [editModal, verifyModal, subViewModal, logoutModal].forEach((modal) => {
      if (modal && !modal.hidden) {
        modal.hidden = true;
      }
    });
  });
});
