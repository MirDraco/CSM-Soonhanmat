/* js/mypage.js — 마이페이지 인터랙션 (담당: 이준모) */

const state = {
  profile: {
    nickname: '순한맛메이트',
    dept: '컴퓨터공학과',
    studentId: '25학번',
    bio: '공강 시간에 같이 점심 드실 학우분 구해요! 매운 거 잘 못 먹는 순한맛 파입니다 🍚'
  },
  freeTimes: [
    { id: 1, day: '월요일', slot: '12:00 ~ 13:30 (점심 피크)' },
    { id: 2, day: '수요일', slot: '13:30 ~ 15:00 (늦은 점심)' }
  ],
  foods: [
    { id: 'korean', label: '🍚 한식', selected: true },
    { id: 'chinese', label: '🥟 중식', selected: false },
    { id: 'japanese', label: '🍣 일식', selected: true },
    { id: 'western', label: '🍝 양식', selected: false },
    { id: 'snack', label: '🍢 분식', selected: true },
    { id: 'cafe', label: '☕ 카페/디저트', selected: false },
    { id: 'fastfood', label: '🍔 패스트푸드', selected: false },
    { id: 'asian', label: '🍜 아시안', selected: false }
  ],
  noti: { match: true, chat: true, marketing: false }
};

let toastTimer;

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// 다크모드
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('soonhanmat-theme', theme);
  const isDark = theme === 'dark';
  const themeBtn = document.getElementById('themeToggleBtn');
  document.getElementById('themeIcon').className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  document.getElementById('menuThemeDesc').textContent = isDark ? '현재 다크 모드 사용 중' : '현재 라이트 모드 사용 중';
  themeBtn.setAttribute('aria-label', isDark ? '라이트모드로 전환' : '다크모드로 전환');
  themeBtn.setAttribute('title', isDark ? '라이트모드로 전환' : '다크모드로 전환');
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  showToast(next === 'dark' ? '다크모드로 전환되었습니다.' : '라이트모드로 전환되었습니다.');
}

// 렌더링
function renderProfile() {
  const { nickname, dept, studentId, bio } = state.profile;
  document.getElementById('displayNickname').textContent = nickname;
  document.getElementById('displayMajor').textContent = dept ? `${dept} · ${studentId}` : studentId;
  document.getElementById('displayBio').textContent = bio || '자기소개가 없습니다.';
  document.getElementById('profileAvatar').textContent = nickname.trim()[0] || '순';
}

function renderFreeTimes() {
  const list = document.getElementById('freeTimeList');
  document.getElementById('freeTimeCount').textContent = `총 ${state.freeTimes.length}개 등록됨`;

  if (!state.freeTimes.length) {
    list.innerHTML = '<div class="empty-box">등록된 공강 시간이 없습니다.</div>';
    return;
  }

  list.innerHTML = state.freeTimes
    .map(
      (item) => `
      <div class="time-item">
        <div><span class="day">${item.day}</span>${item.slot}</div>
        <button type="button" onclick="removeFreeTime(${item.id})" aria-label="삭제">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>`
    )
    .join('');
}

function renderFoods() {
  const wrap = document.getElementById('foodChipContainer');
  const count = state.foods.filter((f) => f.selected).length;
  document.getElementById('foodCountLabel').textContent = `${count}개 선택됨`;

  wrap.innerHTML = state.foods
    .map(
      (food) => `
      <button type="button" class="food-chip ${food.selected ? 'active' : ''}" onclick="toggleFood('${food.id}')">
        ${food.label}
      </button>`
    )
    .join('');
}

window.removeFreeTime = (id) => {
  state.freeTimes = state.freeTimes.filter((item) => item.id !== id);
  renderFreeTimes();
  showToast('공강 시간이 삭제되었습니다.');
};

window.toggleFood = (id) => {
  const target = state.foods.find((f) => f.id === id);
  if (target) target.selected = !target.selected;
  renderFoods();
};

function openSubView(type) {
  const title = document.getElementById('subViewTitle');
  const body = document.getElementById('subViewBody');

  if (type === 'notification') {
    title.textContent = '알림 설정';
    body.innerHTML = `
      <label class="sub-card sub-row"><span>밥약 신청 알림</span><input type="checkbox" ${state.noti.match ? 'checked' : ''} onchange="state.noti.match=this.checked; showToast('설정 저장됨')"></label>
      <label class="sub-card sub-row"><span>채팅 메시지 알림</span><input type="checkbox" ${state.noti.chat ? 'checked' : ''} onchange="state.noti.chat=this.checked; showToast('설정 저장됨')"></label>
      <label class="sub-card sub-row"><span>학식/맛집 추천</span><input type="checkbox" ${state.noti.marketing ? 'checked' : ''} onchange="state.noti.marketing=this.checked; showToast('설정 저장됨')"></label>
    `;
  } else if (type === 'history') {
    title.textContent = '최근 밥약 내역';
    body.innerHTML = `
      <div class="sub-card"><strong>학생회관 돈까스 정식 🍛</strong><br>디자인학부 3학년 · 이번 주 수요일</div>
      <div class="sub-card"><strong>정문 앞 순두부찌개 🍲</strong><br>경영학과 2학년 · 지난 주 금요일</div>
    `;
  } else {
    title.textContent = '이용약관 및 개인정보 처리방침';
    body.innerHTML = `
      <div class="sub-card"><strong>제1조</strong><br>순한맛은 교내 학우들이 공강 시간에 식사 메이트를 찾을 수 있도록 돕는 서비스입니다.</div>
      <div class="sub-card"><strong>제2조</strong><br>인증 정보와 공강 시간 데이터는 매칭 목적 외에 제3자에게 제공되지 않습니다.</div>
    `;
  }

  openModal('subViewModal');
}

// 초기 실행 및 이벤트 등록
document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('soonhanmat-theme');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (systemDark ? 'dark' : 'light'));

  renderProfile();
  renderFreeTimes();
  renderFoods();

  document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
  document.getElementById('menuDarkModeBtn').addEventListener('click', toggleTheme);

  // 프로필 수정
  document.getElementById('openProfileModalBtn').addEventListener('click', () => {
    document.getElementById('inputNickname').value = state.profile.nickname;
    document.getElementById('inputDept').value = state.profile.dept;
    document.getElementById('inputStudentId').value = state.profile.studentId;
    document.getElementById('inputBio').value = state.profile.bio;
    document.getElementById('bioCharCount').textContent = state.profile.bio.length;
    openModal('profileModal');
  });

  document.getElementById('inputBio').addEventListener('input', (e) => {
    document.getElementById('bioCharCount').textContent = e.target.value.length;
  });

  document.getElementById('profileEditForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nickname = document.getElementById('inputNickname').value.trim();
    if (!nickname) return showToast('닉네임을 입력해 주세요.');

    state.profile.nickname = nickname;
    state.profile.dept = document.getElementById('inputDept').value.trim();
    state.profile.studentId = document.getElementById('inputStudentId').value;
    state.profile.bio = document.getElementById('inputBio').value.trim();
    renderProfile();
    closeModal('profileModal');
    showToast('프로필이 수정되었습니다.');
  });

  // 공강 시간 추가
  document.getElementById('addFreeTimeBtn').addEventListener('click', () => {
    const day = document.getElementById('daySelect').value;
    const slot = document.getElementById('timeSlotSelect').value;
    if (state.freeTimes.some((t) => t.day === day && t.slot === slot)) {
      return showToast('이미 등록된 공강 시간입니다.');
    }
    state.freeTimes.push({ id: Date.now(), day, slot });
    renderFreeTimes();
    showToast(`${day} 공강 시간이 추가되었습니다.`);
  });

  // 부가 메뉴 & 알림
  document.querySelectorAll('.subview-trigger').forEach((btn) => {
    btn.addEventListener('click', () => openSubView(btn.dataset.subview));
  });
  document.getElementById('headerNotiBtn').addEventListener('click', () => openSubView('notification'));

  // 로그아웃
  document.getElementById('openLogoutModalBtn').addEventListener('click', () => openModal('logoutModal'));
  document.getElementById('confirmLogoutBtn').addEventListener('click', () => {
    closeModal('logoutModal');
    openModal('loggedOutScreen');
  });
  document.getElementById('reloginBtn').addEventListener('click', () => {
    closeModal('loggedOutScreen');
    showToast('다시 로그인되었습니다.');
  });

  // 모달 닫기
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.classList.remove('open');
    });
  });

  // 하단 탭 안내
  document.querySelectorAll('.tab-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => showToast(`'${btn.dataset.tab}' 화면으로 이동합니다.`));
  });
});
