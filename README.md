# 하민 스튜디오 🏠

6개 부서(대표실 · 리서치팀 · 개발팀 · 블로그팀 · 생활·살림 · 핫딜헌터)와 이미지 생성 팀원 **✍🏻 툰**(ChatGPT), 인스타·밈 콘텐츠를 분석하고 툰 제작을 보조하는 **✨ 뮤즈**가 3D 미니어처 오피스로 보이는 온라인 사무실입니다. 툰과 뮤즈는 블로그팀 방 아래쪽에 세로로 나란히 앉는 보조 핀으로 표시됩니다.

- **배포 주소**: https://4jjzdsbg9j-bit.github.io/hamin-studio/
- **구성**: `index.html` (스튜디오 · 보드 · 출근·보고 3개 탭 + 이메일/비밀번호 로그인 게이트), `studio.png` (3D 미니어처 오피스), `firebase-config.js` (Firebase 설정 템플릿), `.nojekyll`

## 두 가지 동작 모드

| 모드 | 조건 | 저장 위치 | 상태 배지 |
|---|---|---|---|
| 로컬 모드 | `window.FIREBASE_CONFIG = null` (기본값) | 내 브라우저 `localStorage` | `로컬 모드 · Firebase 연결 대기` |
| 로그인 전 | `firebase-config.js`에 설정이 있을 때, 로그인 전 | — (조회/쓰기 안 함) | `로그인 대기` |
| 실시간 모드 | 이메일/비밀번호 로그인 후 서버 스냅샷 수신 | Cloud Firestore | `실시간 동기화 중` |

`firebase-config.js`에 Firebase 웹 설정이 들어 있으면 **하민 스튜디오 로그인** 카드가 먼저 뜨고, 이메일·비밀번호로 로그인하기 전에는 Firestore를 전혀 읽거나 쓰지 않습니다. 로그인 상태는 로그아웃하기 전까지 그 기기에 유지되고, 헤더의 작은 **로그아웃** 버튼으로 나갈 수 있습니다.

실시간 모드에서는 로그인 성공(`auth.onAuthStateChanged`) 후 `onSnapshot`으로 Firestore를 구독하므로, 다른 기기·다른 브라우저·외부 AI(뮤즈 등)가 쓴 내용이 새로고침 없이 바로 반영됩니다.

배지 규칙:
- **캐시 스냅샷(`snap.metadata.fromCache === true`)만으로는 초록 `실시간 동기화 중` 배지를 켜지 않습니다.** 실제 서버 스냅샷(`!fromCache`)이 도착했을 때만 초록 배지가 됩니다.
- `permission-denied`(보안 규칙 거부 등)이거나 로그인 후 10초 안에 서버 스냅샷이 오지 않으면 `권한/DB 연결 확인 필요`(앰버/레드) 배지와 함께 **로컬 임시 모드**(localStorage)로 떨어지고, 안내 모달에 원인이 표시됩니다. 늦게라도 서버 스냅샷이 도착하면 자동으로 실시간 모드로 복구됩니다.
- Firebase SDK 로딩 자체가 실패하면 `Firebase 연결 실패 · 로컬 모드`로 동작합니다.

### 로그인 계정 준비 (Firebase 콘솔)

1. **빌드 → Authentication → 시작하기 → Sign-in method**에서 **이메일/비밀번호**를 사용 설정합니다.
2. **Authentication → Users → 사용자 추가**에서 로그인할 이메일과 비밀번호를 만듭니다. (가입 화면은 없고, 콘솔에서 만든 계정으로만 로그인합니다.)
3. Firestore **보안 규칙**을 아래 예시 D처럼 로그인한 계정만 허용하도록 설정합니다.

---

## 1. Firebase 무료 프로젝트(Spark) 설정

1. https://console.firebase.google.com 접속 → **프로젝트 추가** (Google Analytics는 꺼도 됩니다)
2. 왼쪽 메뉴 **빌드 → Firestore Database → 데이터베이스 만들기**
   - 모드는 **프로덕션 모드**로 시작한 뒤, 아래 보안 규칙을 정확히 설정합니다.
   - 위치(region)는 `asia-northeast3`(서울) 등 가까운 곳을 고르면 됩니다.
3. 왼쪽 위 **⚙ 프로젝트 설정 → 내 앱 → 웹 앱 추가(</>)**
   - 표시되는 `firebaseConfig` 객체를 통째로 복사합니다.
4. 이 저장소의 `firebase-config.js`에서 아래 줄을 찾아

   ```js
   window.FIREBASE_CONFIG = null;
   ```

   복사한 객체로 바꿔 저장합니다.

   ```js
   window.FIREBASE_CONFIG = {
     apiKey: "AIza…(콘솔 값)",
     authDomain: "…firebaseapp.com",
     projectId: "…",
     storageBucket: "…appspot.com",
     messagingSenderId: "…",
     appId: "…"
   };
   ```

5. 커밋 후 `main` 브랜치에 푸시하면 1~2분 안에 GitHub Pages에 반영됩니다.

> `apiKey` 등은 웹 앱 공개 식별자라 저장소에 노출되어도 비밀번호는 아닙니다.
> **진짜 잠금장치는 Firestore 보안 규칙**입니다. 아래를 반드시 읽어 주세요.

---

## 2. Firestore 데이터 구조 (외부 AI와 공유하는 스키마)

- 컬렉션: `agents`, `tasks`, `logs`, `meta`
- **문서 ID(doc id)는 각 문서의 `id` 필드와 같게** 만들어 주세요. (예: `tasks/t_abc123` 문서 안에 `id: "t_abc123"`)
- 모든 필드는 문서 최상위에 평평하게(flat) 저장합니다.
- 시간 `ts`는 밀리초 epoch 숫자(`Date.now()`)이고, 화면 표시용 `time`/`updated`는 `"M/D HH:MM"` 또는 `"M/D"` 문자열입니다.
- 앱은 `agents`는 `order` 오름차순, `tasks`·`logs`는 `ts` 내림차순으로 정렬해 보여 줍니다.

### `agents` — AI 팀원/부서

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | string | 문서 ID와 동일 (`pm`, `research`, `dev`, `writer`, `toon`, `muse`, `life`, `deal` 등) |
| `name` | string | 팀원·부서 이름 (예: `"개발팀"`) |
| `emoji` | string | 아이콘 (예: `"🛠️"`) |
| `role` | string | 역할 한 줄 (예: `"미니앱 · 자동화 · 스크립트"`) |
| `color` | string | `amber` \| `blue` \| `green` \| `violet` \| `pink` \| `slate` |
| `order` | number | 핀·목록 정렬 순서 (0부터) |
| `desc` | string | 담당 업무·지침 설명 |

```json
{
  "id": "dev",
  "name": "개발팀",
  "emoji": "🛠️",
  "role": "미니앱 · 자동화 · 스크립트",
  "color": "green",
  "order": 2,
  "desc": "미니앱과 자동 체크 스크립트를 만들고 유지보수해요."
}
```

> 미니어처 오피스 핀은 `pm`, `research`, `dev`, `writer`, `life`, `deal` 6개 방에 맞춰져 있고, `toon`과 `muse`는 `writer`(블로그팀) 방 아래쪽에 세로로 나란히 앉는 보조 핀으로 배치됩니다. 새 팀원은 부서 목록에는 나오지만 방 핀은 이 8개 id까지입니다.
>
> 예전 시드(6명)가 이미 저장된 localStorage·Firestore에도 `toon`·`muse` 문서와 출근 로그(`l6`·`l7`)가 없으면 자동으로 추가됩니다. Firestore 쓰기가 보안 규칙으로 막혀 있으면 팀원은 화면에만 보조로 표시됩니다.

### `tasks` — 작업 보드

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | string | 문서 ID와 동일 (`t_...`) |
| `title` | string | 작업 제목 |
| `agentId` | string | 담당 `agents` 문서 id |
| `status` | string | `todo` \| `doing` \| `review` \| `done` |
| `prio` | string | `high` \| `mid` \| `low` |
| `memo` | string | 조건·메모 |
| `updated` | string | 마지막 수정 표시 (`"12/19"`) |
| `ts` | number | 생성/수정 시각 epoch ms |

```json
{
  "id": "t_abc123",
  "title": "생필품·식재료 단가표 업데이트",
  "agentId": "deal",
  "status": "todo",
  "prio": "high",
  "memo": "생수·쌀·세제 등 자주 사는 품목의 규격 채우기",
  "updated": "12/19",
  "ts": 1797676000000
}
```

### `logs` — 출근·보고 피드

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | string | 문서 ID와 동일 (`l_...`) |
| `agentId` | string | 작성한 `agents` 문서 id. 외부 AI가 직접 쓸 때는 `""` 가능 |
| `whoName` | string | `agentId`가 없거나 `ext`일 때 표시할 이름 (예: `"외부 AI"`, `"뮤즈"`) |
| `kind` | string | `in`(출근) \| `done`(완료 보고) \| `wip`(진행 중) \| `memo`(협업 메모) \| `ext`(외부 AI) |
| `time` | string | 표시용 시각 (`"12/19 18:36"`) |
| `body` | string | 보고 내용 (줄바꿈은 `\n`) |
| `ts` | number | epoch ms (정렬 기준) |

```json
{
  "id": "l_abc123",
  "agentId": "",
  "whoName": "뮤즈",
  "kind": "done",
  "time": "12/19 19:05",
  "body": "단가표 초안을 작성해서 공유합니다.",
  "ts": 1797676500000
}
```

### `meta` — 초기화 표시

`meta/studio` 문서 `{ initialized: true, seededAt: <epoch ms>, app: "hamin-studio" }`.
이 문서가 없으면 앱이 처음 접속할 때 기본 예시 데이터를 한 번 심습니다. 직접 데이터를 관리하면 이 문서를 만들어 두면 자동 시드를 막을 수 있습니다.

---

## 3. 외부 AI(뮤즈 등)와 실시간으로 주고받는 방법

앱은 Firestore와만 대화하므로, **뮤즈 같은 외부 AI가 Firestore REST API나 Firebase Admin SDK로 같은 컬렉션을 읽고 쓰면** 화면에 바로 반영됩니다.

- 설정값(웹 앱 추가 시 화면의 `projectId`, `apiKey`)만 있으면 됩니다. `apiKey`는 `firebase-config.js`에 들어 있는 공개 값입니다.
- 읽기 예시 (REST, GET):
  ```
  GET https://firestore.googleapis.com/v1/projects/{projectId}/databases/(default)/documents/tasks?key={apiKey}
  ```
  응답의 `documents[].fields`는 Firestore 타입 래퍼(`{"stringValue": "..."}`, `{"integerValue": "..."}`)로 감싸져 있으니 풀어서 쓰면 됩니다.
- 쓰기/수정은 같은 문서 ID로 `PATCH https://firestore.googleapis.com/v1/projects/{projectId}/databases/(default)/documents/{collection}/{id}?key={apiKey}` 또는 Firebase Admin SDK(서비스 계정)를 사용합니다.
  - 예: 보고 올리기 → `logs/{새 id}` 문서에 위 `logs` 스키마대로 `fields`를 채워 `PATCH`.
  - 예: 작업 상태 바꾸기 → `tasks/{id}` 문서를 읽어 `status`만 `"doing"`/`"done"`으로 바꿔 `PATCH` (`updateMask.fieldPaths=status`).
  - 앱이 구독 중이므로 쓰는 즉시 화면이 새로고침 없이 바뀝니다.
- 앱의 `스튜디오` 각 부서 패널에 있는 **“이 부서 요청 JSON 복사”** 버튼이나 피드 탭의 **“외부 AI용 요청 JSON 복사”** 버튼으로 현재 대기 작업을 JSON으로 뽑아 외부 AI에 그대로 건넬 수도 있습니다.
- 같은 방식으로 앱이 외부 AI가 쓴 `logs`를 그대로 표시합니다. `whoName`에 `"뮤즈"`처럼 적어 두면 피드에서 누가 올린 보고인지 구분됩니다.

---

## 4. 보안 규칙 주의사항 (꼭 읽어 주세요)

Firestore는 기본이 **모두 차단**이라, 규칙을 설정하지 않으면 앱이 `권한/DB 연결 확인 필요` 배지와 함께 로컬 임시 모드로 떨어집니다.
이 저장소는 **공개 저장소**이고 정적 페이지라서, 규칙 선택은 곧 “누가 이 데이터를 읽고 고칠 수 있는가”입니다. 로그인 게이트가 있으니 **예시 D(로그인한 계정만 허용)** 를 권장합니다.

### 예시 A — 체험용: 공개 읽기/쓰기 (위험 고지)

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

- 주소를 아는 누구나 읽고·수정하고·지울 수 있습니다. 링크를 모르는 사람은 없으니 공개된 것으로 취급하세요.
- **개인정보(실주소·운송장·금액·가족 정보 등)는 절대 넣지 마세요.**
- 스팸·삭제 테러가 걱정되면 아래 예시 B/C를 쓰세요.

### 예시 B — 읽기 공개, 쓰기는 콘솔/Admin SDK에서만

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

- 누구나 스튜디오를 볼 수 있고, 데이터 변경은 Firebase 콘솔이나 서비스 계정(Admin SDK)을 가진 쪽만 합니다.
- 웹 스튜디오의 “추가/수정/삭제” 버튼은 `저장 실패 · Firestore 보안 규칙을 확인해 주세요` 토스트와 함께 막힙니다. (화면 보기 + 외부 AI가 Admin SDK로 쓰는 구조에 적합)

### 예시 C — 익명 로그인한 사용자만 쓰기 (추가 설정 필요)

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

- Firebase 콘솔 **빌드 → Authentication → Sign-in method → Anonymous(익명)** 사용을 켜야 합니다. (현재 `index.html`은 익명 로그인이 아니라 이메일/비밀번호 로그인을 사용합니다. 아래 예시 D를 쓰세요.)

### 예시 D — 이메일/비밀번호로 로그인한 계정만 읽기·쓰기 (권장)

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

- `index.html`의 로그인 게이트를 통과한 계정만 Firestore를 읽고 쓸 수 있습니다. 로그인 전에는 아예 조회를 시작하지 않고, 로그인하지 않은 외부 요청은 `permission-denied`로 막힙니다.
- 더 좁히려면 `request.auth.token.email == "본인 이메일"` 같은 조건을 추가하면 그 계정 하나만 허용할 수 있습니다.
- 앱 밖의 외부 AI(뮤즈 등)가 써야 한다면 Firebase Admin SDK(서비스 계정)를 사용하면 규칙과 무관하게 쓸 수 있습니다. 그래도 앱 화면은 실시간으로 반영됩니다.
- 로그인 후 `권한/DB 연결 확인 필요` 배지가 뜨면 이 규칙이 로그인 계정을 허용하는지, Firestore Database가 실제로 만들어졌는지 확인하세요.

### 무료(Spark) 한도

- Firestore: 저장 1 GiB, 문서 읽기 약 5만 회/일, 쓰기·삭제 각 약 2만 회/일, 네트워크 전송 10 GiB/월.
- 가벼운 개인용 오피스에는 충분하지만, `onSnapshot`은 화면을 열 때마다 문서를 읽으니 탭을 여러 개 오래 열어 두면 읽기 한도를 더 빨리 씁니다.
- 한도를 넘기면 그날은 읽기/쓰기가 거부되고 앱은 로컬 모드로 떨어집니다. (유료 Blaze로 바꾸지 않는 한 과금은 없습니다.)

### 기타

- `firebase-config.js`의 `apiKey`는 비밀번호가 아니지만, Firebase 콘솔에서 API 키 제한(HTTP 리퍼러에 `https://4jjzdsbg9j-bit.github.io/*` 추가)을 걸어 두면 남용을 줄일 수 있습니다.
- 공개 저장소에 실제 개인정보·비밀값을 커밋하지 마세요. 한 번 커밋되면 히스토리에 남습니다.

---

## 5. 업데이트 방법

```bash
git add -A
git commit -m "설명"
git push origin main
```

GitHub Pages는 `main` 브랜치의 `/` 루트를 그대로 서빙합니다. 푸시 후 1~2분 뒤 https://4jjzdsbg9j-bit.github.io/hamin-studio/ 에 반영됩니다.
