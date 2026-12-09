// =========================================================
// data.js — 모든 화면이 같이 쓰는 공통 가짜(더미) 데이터 (담당: 박민찬)
// 화면 파일에서 data.js → common.js → 화면.js 순서로 불러와요.
// 키 이름은 AI_GUIDE.md 규격을 따릅니다.
// =========================================================

// 가상 학생 8명
const students = [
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
    nick: "쌀국수조아",
    major: "정보보호학과",
    grade: 3,
    free: [
      { day: "월", start: "12:00", end: "13:30" },
      { day: "목", start: "12:00", end: "13:30" }
    ],
    food: "베트남",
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

// 순천향대 교내 식당 10곳 (category: "한식" | "중식" | "일식" | "분식" | "베트남")
const restaurants = [
  // 향설생활관 2 식당
  { id: 1, name: "크앙분식", category: "분식", location: "향설생활관 2 식당" },
  { id: 2, name: "헐큰한 뼈해장국", category: "한식", location: "향설생활관 2 식당" },
  { id: 3, name: "또바기 육개장", category: "한식", location: "향설생활관 2 식당" },
  { id: 4, name: "탕탕칼제비", category: "한식", location: "향설생활관 2 식당" },

  // 향설생활관 1 식당 (학식당)
  { id: 5, name: "향설 1 학식당", category: "한식", location: "향설생활관 1 식당" },

  // 교직원식당 (학식당)
  { id: 6, name: "교직원식당", category: "한식", location: "교직원식당" },

  // 학생회관 식당
  { id: 7, name: "대한짜장", category: "중식", location: "학생회관 식당" },
  { id: 8, name: "홍대쌀국수", category: "베트남", location: "학생회관 식당" },
  { id: 9, name: "공여사맛집", category: "한식", location: "학생회관 식당" },
  { id: 10, name: "하즈벤", category: "일식", location: "학생회관 식당" }
];

// 매칭 신청 내역 3개 (status: "신청됨" | "매칭 완료" | "취소")
const matches = [
  { id: 1, studentId: 1, date: "12/10(목)", time: "12:10", restaurantId: 2, status: "매칭 완료" },
  { id: 2, studentId: 4, date: "12/11(금)", time: "12:20", restaurantId: 10, status: "신청됨" },
  { id: 3, studentId: 5, date: "12/8(화)", time: "12:00", restaurantId: 1, status: "취소" }
];

// 현재 로그인한 대표 사용자 (김순대)
const me = {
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
