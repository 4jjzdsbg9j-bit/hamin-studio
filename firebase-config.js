/*
  하민 스튜디오 — Firebase 웹 앱 설정 템플릿
  ============================================================

  지금은 window.FIREBASE_CONFIG = null 이라서 스튜디오는 자동으로
  "로컬 모드(localStorage)" 로 동작합니다. 내 브라우저에만 저장돼요.

  아래 설정을 실제 Firebase 프로젝트 값으로 바꾸면 GitHub Pages에서도
  Firestore 컬렉션(agents, tasks, logs)을 실시간(onSnapshot)으로 주고받습니다.
  다른 브라우저 · 휴대폰 · 외부 AI(뮤즈 등)와 같은 데이터를 보게 돼요.

  설정 순서 (무료 Spark 요금제로 충분합니다)
  ------------------------------------------------------------
  1) https://console.firebase.google.com → 프로젝트 추가
  2) 빌드 → Firestore Database → 데이터베이스 만들기
  3) 프로젝트 설정(⚙) → 내 앱 → 웹 앱 추가(</>) → 표시된 firebaseConfig 복사
  4) 아래 null 을 그 객체로 교체하고 저장 → 커밋/푸시
  5) Firestore 보안 규칙은 README.md 의 예시를 참고해 꼭 설정할 것!

  예시:
    window.FIREBASE_CONFIG = {
      apiKey: "여기에_콘솔의_apiKey",
      authDomain: "여기에_콘솔의_authDomain",
      projectId: "여기에_콘솔의_projectId",
      storageBucket: "여기에_콘솔의_storageBucket",
      messagingSenderId: "여기에_콘솔의_messagingSenderId",
      appId: "여기에_콘솔의_appId"
    };

  ⚠️ 주의
  - 위 값들은 웹 앱을 식별하는 공개 값이라 비밀번호는 아니지만,
    Firestore 보안 규칙이 곧 "잠금장치"입니다. 규칙이 열려 있으면
    인터넷의 누구나 읽고/수정/삭제할 수 있어요.
  - 공개 저장소이므로 개인정보·민감정보는 절대 넣지 마세요.
  - 이 파일에는 가짜 키를 진짜처럼 적지 말고, 사용할 때 콘솔 값을 붙여넣으세요.
*/

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAQdpaEkHChIM26gq6PNRddx7NSJpXB8C4",
  authDomain: "hamin-studio.firebaseapp.com",
  projectId: "hamin-studio",
  storageBucket: "hamin-studio.firebasestorage.app",
  messagingSenderId: "459245080690",
  appId: "1:459245080690:web:beede08714752df15cb2eb"
};

// 선택: 컬렉션 이름을 바꾸고 싶을 때만 수정하세요. (기본값 그대로면 지우지 않아도 됩니다.)
window.STUDIO_COLLECTIONS = {
  agents: "agents",
  tasks: "tasks",
  logs: "logs",
  meta: "meta"
};
