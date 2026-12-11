# AI_GUIDE — 순한맛 공강 혼밥 메이트

이 파일은 어떤 AI(Claude, ChatGPT, Gemini 등)를 쓰든 **새 대화를 시작할 때 맨 먼저 붙여 넣는** 공통 규칙이에요.
그다음 "내가 고칠 파일"을 붙여 넣고 요청하세요.

## 무엇을 만드나
- 창의소프트웨어설계 기말 팀프로젝트(3팀 순한맛)의 **웹 프로토타입**: 공강 시간이 겹치는 같은 학교 학생과 밥 먹을 사람을 찾아 주는 서비스
- 대표 사용자: 아는 사람이 거의 없는 복학생·편입생 (김순대, 24세, 군 전역 후 복학한 2학년, 스마트폰 사용)
- **서버·DB·실제 로그인 없음.** 가짜(더미) 데이터로 진짜처럼 보이게만 만든다.
- 교수님은 `index.html`을 더블클릭해서 열고, 버튼만 눌러 모든 화면을 돌아본다.

## 기술 규칙 (반드시)
- HTML + CSS + 순수 JavaScript만 쓴다.
- 쓰지 않는 것: React·Vue 같은 프레임워크, 빌드 도구, `<script type="module">`, `import`/`export`, `fetch()`, 인터넷 주소에서 불러오는 라이브러리(CDN).
  - 예외: 글꼴 **Pretendard**와 아이콘 **Font Awesome**만 `css/common.css`에서 인터넷으로 불러온다. 화면 파일에 따로 `<link>`를 넣지 않는다. 인터넷이 없으면 기기 기본 글꼴로 보이고 아이콘은 안 보인다.
  - 이유: 파일을 더블클릭(file://)으로 열면 모듈과 fetch가 막힌다.
- 스크립트는 일반 `<script src="js/파일.js"></script>`로, `data.js` → `common.js` → 화면 js 순서로 넣는다.
- 화면 사이에 값을 넘길 때는 URL 쿼리(`mate.html?restaurant=3`)를 쓴다. localStorage에 기대지 않는다.
  - 예외: 라이트/다크 모드 기억은 `common.js`가 localStorage에 저장한다. 저장이 안 되면 라이트로 시작한다.
- 모바일(휴대폰 화면) 기준으로 만든다. 가로 360~430px에서 보기 좋게.

## 파일 구조와 담당
| 파일 | 화면 | 담당 |
| --- | --- | --- |
| `index.html` | 0 로그인 | 박민찬 |
| `main.html` | 1 메인 페이지 | 박민찬 |
| `mate.html` | 2 메이트 찾기 | 양한세 |
| `restaurant.html` | 3 식당 페이지 | 정에디 |
| `mypage.html` | 4 마이 페이지 | 이준모 |
| `css/common.css` | 공통 색·글꼴·버튼·하단 탭 | 박민찬 (값은 양한세) |
| `js/data.js` | 가짜 데이터 | 박민찬 |
| `js/common.js` | 하단 탭 등 공통 코드 | 박민찬 |
| `css/화면.css`, `js/화면.js`, `images/화면/` | 각 화면 전용 (화면 = login, main, mate, restaurant, mypage) | 각 화면 담당 |

**내 담당 파일만 만들고 고친다.** 공통 파일을 바꿔야 하면 코드를 고치지 말고 "무엇을 왜 바꿀지"만 알려 달라.

## 화면과 버튼 흐름
| 번호 | 화면 | 보여주는 것 | 버튼 → 이동 |
| --- | --- | --- | --- |
| 0 | 로그인 | 서비스 로고, 아이디·비밀번호 입력칸 | [로그인] → main.html (입력값 확인 없이 이동, 실제 인증 없음) |
| 1 | 메인 | 서비스 소개, 주요 메뉴 안내, 하단 탭 | [메이트 찾기] → mate.html, [식당 보기] → restaurant.html, [마이 페이지] → mypage.html |
| 2 | 메이트 찾기 | 장소·시간·메뉴 필터, 가상 학생 목록(공강 시간·선호 음식) | [매칭 신청] → 신청 완료 표시 → mypage.html 신청 내역, [메인으로] → main.html |
| 3 | 식당 | 카테고리 필터(한식·중식·일식·분식·베트남), 교내 식당 목록(식당명·카테고리·위치) | [식당 선택] → mate.html?restaurant=식당id (장소가 채워진 채로), [메인으로] → main.html |
| 4 | 마이 | 프로필(사진 수정), 선호 음식·공강 시간, 매칭 신청 내역 | [메이트 찾기] → mate.html, [로그아웃] → index.html, [메인으로] → main.html |

- 로그인을 뺀 모든 화면 아래에 하단 탭(메인 / 메이트 찾기 / 식당 / 마이)이 있다. `common.js`가 그린다.
- 식당에는 별점·평점·후기를 넣지 않는다.

## 가짜 데이터 (js/data.js, 전역 변수)
```js
const students = [ // 가상 학생 8명
  { id: 1, nick: "국밥러버", major: "경영학과", grade: 2, free: [{ day: "화", start: "12:00", end: "13:30" }], food: "한식", photo: "images/main/student1.png" },
];
const restaurants = [ // 순천향대 교내 식당 10곳 (category: "한식" | "중식" | "일식" | "분식" | "베트남")
  { id: 1, name: "크앙분식", category: "분식", location: "향설생활관 2 식당" },
];
const matches = [ // 매칭 신청 내역 3개
  { id: 1, studentId: 1, date: "12/2(화)", time: "12:10", restaurantId: 1, status: "신청됨" }, // status: "신청됨" | "매칭 완료" | "취소"
];
const me = { nick: "김순대", grade: 2, note: "복학", free: [{ day: "화", start: "12:00", end: "13:30" }, { day: "목", start: "12:00", end: "13:30" }], food: "한식", photo: "" };
```
- 형식(키 이름)은 바꾸지 말고 이 이름 그대로 읽어서 쓴다. 값이 0이거나 빈 칸이면 아직 정해지지 않은 것.

## 디자인
- 색·글꼴·버튼·하단 탭 모양은 **`DESIGN.md`**를 따른다. AI에게는 이 파일과 `DESIGN.md`를 같이 붙여 넣는다.
- 색·글꼴·모양은 `css/common.css`의 CSS 변수로 쓰고 (예: `var(--color-primary)`), 화면 파일에 색 값(#...)을 직접 쓰지 않는다.
