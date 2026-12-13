/* js/mypage.js — 마이페이지 인터랙션 (담당: 이준모) */

document.addEventListener('DOMContentLoaded', () => {
  const MATCH_STORAGE_KEY = 'soonhanmat-matches';
  const CANCELLED_DEFAULT_KEY = 'soonhanmat-cancelled-defaults';
  const VERIFY_STORAGE_KEY = 'soonhanmat-verified';

  const studentList = typeof students !== 'undefined' && Array.isArray(students) ? students : [];
  const restaurantList = typeof restaurants !== 'undefined' && Array.isArray(restaurants) ? restaurants : [];
  const defaultMatches = typeof matches !== 'undefined' && Array.isArray(matches) ? matches : [];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function findStudentById(id) {
    return studentList.find((s) => String(s.id) === String(id)) || null;
  }

  function findRestaurantById(id) {
    return restaurantList.find((r) => String(r.id) === String(id)) || null;
  }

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
    } catch (e) {
      // 저장이 막혀 있어도 현재 화면에 표시해요.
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
    if (!exists) {
      savedMatches.unshift(urlMatch);
      saveMatches(savedMatches);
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
                  '">취소</button>'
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
    });
  }

  renderMatchHistory();

  // 1. 프로필 수정 바텀 시트 모달 열기/닫기
  const editModal = document.getElementById('editModal');
  const openBtn = document.getElementById('openEditModalBtn');
  const closeBtn = document.getElementById('closeEditModalBtn');
  const editForm = document.getElementById('profileEditForm');

  const profileNameEl = document.getElementById('profileName');
  const profileDeptEl = document.getElementById('profileDept');
  const inputName = document.getElementById('inputName');
  const inputDept = document.getElementById('inputDept');

  if (openBtn && editModal) {
    openBtn.addEventListener('click', () => {
      inputName.value = profileNameEl.textContent.trim();
      inputDept.value = profileDeptEl.textContent.trim();
      editModal.hidden = false;
    });
  }

  if (closeBtn && editModal) {
    closeBtn.addEventListener('click', () => {
      editModal.hidden = true;
    });
  }

  // 모달 바깥 어두운 배경 클릭 시 닫기
  if (editModal) {
    editModal.addEventListener('click', (e) => {
      if (e.target === editModal) {
        editModal.hidden = true;
      }
    });
  }

  // 프로필 저장 처리
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      profileNameEl.textContent = inputName.value.trim();
      profileDeptEl.textContent = inputDept.value.trim();
      editModal.hidden = true;
    });
  }

  // 1-2. 재학생 인증 더미 모달
  const verifyModal = document.getElementById('verifyModal');
  const openVerifyBtn = document.getElementById('openVerifyModalBtn');
  const closeVerifyBtn = document.getElementById('closeVerifyModalBtn');
  const verifyBadgeLabel = document.getElementById('verifyBadgeLabel');
  const verifyStepForm = document.getElementById('verifyStepForm');
  const verifyStepDone = document.getElementById('verifyStepDone');
  const verifyEmailForm = document.getElementById('verifyEmailForm');
  const inputSchoolEmail = document.getElementById('inputSchoolEmail');
  const verifyDoneEmail = document.getElementById('verifyDoneEmail');
  const confirmVerifyDoneBtn = document.getElementById('confirmVerifyDoneBtn');

  let verifiedEmail = loadVerifiedEmail();

  function updateVerifyBadge() {
    if (!openVerifyBtn || !verifyBadgeLabel) return;
    if (verifiedEmail) {
      openVerifyBtn.classList.remove('badge-requested');
      openVerifyBtn.classList.add('badge-matched');
      verifyBadgeLabel.textContent = '재학생 인증 완료';
    } else {
      openVerifyBtn.classList.remove('badge-matched');
      openVerifyBtn.classList.add('badge-requested');
      verifyBadgeLabel.textContent = '재학생 인증';
    }
  }

  updateVerifyBadge();

  if (openVerifyBtn && verifyModal) {
    openVerifyBtn.addEventListener('click', () => {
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

  function closeVerifyModal() {
    if (verifyModal) verifyModal.hidden = true;
  }

  if (closeVerifyBtn) {
    closeVerifyBtn.addEventListener('click', closeVerifyModal);
  }
  if (confirmVerifyDoneBtn) {
    confirmVerifyDoneBtn.addEventListener('click', closeVerifyModal);
  }
  if (verifyModal) {
    verifyModal.addEventListener('click', (e) => {
      if (e.target === verifyModal) {
        closeVerifyModal();
      }
    });
  }

  if (verifyEmailForm) {
    verifyEmailForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = inputSchoolEmail ? inputSchoolEmail.value.trim() : '';
      if (!email) return;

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

  // ESC 키로 열려 있는 모달 닫기
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (editModal && !editModal.hidden) {
      editModal.hidden = true;
    }
    if (verifyModal && !verifyModal.hidden) {
      closeVerifyModal();
    }
  });

  // 2. 공강 시간 & 선호 음식 칩(Pill) 클릭 토글
  const prefPills = document.querySelectorAll('.pref-pill');
  prefPills.forEach((pill) => {
    pill.style.cursor = 'pointer';
    pill.addEventListener('click', () => {
      pill.classList.toggle('active');
    });
  });

  // 3. 상단 활동 요약 카드 클릭 시 매칭 내역 필터링
  const statBoxes = document.querySelectorAll('.stat-box');

  statBoxes.forEach((box) => {
    box.addEventListener('click', () => {
      const filter = box.dataset.filter; // 'all', 'pending', 'done'
      const historyCards = document.querySelectorAll('.history-card');

      historyCards.forEach((card) => {
        const badge = card.querySelector('.status-badge');
        if (!badge) return;
        if (filter === 'all') {
          card.style.display = 'flex';
        } else if (filter === 'pending') {
          // 진행 중: 매칭 성사/완료(matched) 또는 신청됨/수락 대기(pending)
          const isOngoing = badge.classList.contains('matched') || badge.classList.contains('pending');
          card.style.display = isOngoing ? 'flex' : 'none';
        } else if (filter === 'done') {
          card.style.display = badge.classList.contains('done') ? 'flex' : 'none';
        }
      });
    });
  });
});
