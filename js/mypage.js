/* js/mypage.js — 마이페이지 인터랙션 (담당: 이준모) */

document.addEventListener('DOMContentLoaded', () => {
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
  const historyCards = document.querySelectorAll('.history-card');

  statBoxes.forEach((box) => {
    box.addEventListener('click', () => {
      const filter = box.dataset.filter; // 'all', 'pending', 'done'

      historyCards.forEach((card) => {
        const badge = card.querySelector('.status-badge');
        if (filter === 'all') {
          card.style.display = 'flex';
        } else if (filter === 'pending') {
          // 진행 중: 매칭 성사(matched) 또는 수락 대기(pending)
          const isOngoing = badge.classList.contains('matched') || badge.classList.contains('pending');
          card.style.display = isOngoing ? 'flex' : 'none';
        } else if (filter === 'done') {
          card.style.display = badge.classList.contains('done') ? 'flex' : 'none';
        }
      });
    });
  });
});
