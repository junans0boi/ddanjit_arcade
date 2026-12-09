<!--
   _____________________________________
  |  ___________________________________|
  | |  이 README를 원문으로 읽고 있다면
  | |  당신도 지금 일하는 중은 아니군요.
  | |  어서 오세요, 동지.
  | |___________________________________|
  |_____________________________________|
         \ \                 / /
          \_\_______________/_/
-->

<p align="center">
  <img src="docs/readme/hero.svg" alt="딴짓오락실 — DDANJIT ARCADE" width="100%">
</p>

<p align="center">
  <a href="README.md">English</a> · <b>한국어</b>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white">
  <img alt="Node 24+" src="https://img.shields.io/badge/Node-%E2%89%A524-5fa04e?logo=nodedotjs&logoColor=white">
  <img alt="node:sqlite" src="https://img.shields.io/badge/DB-node%3Asqlite%20(%ED%8C%8C%EC%9D%BC%20%ED%95%98%EB%82%98)-003b57?logo=sqlite&logoColor=white">
  <img alt="tests" src="https://img.shields.io/badge/%ED%85%8C%EC%8A%A4%ED%8A%B8-147%EA%B0%9C%20%ED%86%B5%EA%B3%BC-2fd47a">
  <br>
  <img alt="로그인 없음" src="https://img.shields.io/badge/%EB%A1%9C%EA%B7%B8%EC%9D%B8-%EC%97%86%EC%9D%8C-lightgrey">
  <img alt="결제 없음" src="https://img.shields.io/badge/%EA%B2%B0%EC%A0%9C-%EC%97%86%EC%9D%8C-lightgrey">
  <img alt="기본 무음" src="https://img.shields.io/badge/%EC%86%8C%EB%A6%AC-%EA%B8%B0%EB%B3%B8%20%EB%AC%B4%EC%9D%8C-lightgrey">
  <img alt="추적 쿠키 0" src="https://img.shields.io/badge/%EC%B6%94%EC%A0%81%20%EC%BF%A0%ED%82%A4-0-lightgrey">
  <img alt="게임 중 광고 0" src="https://img.shields.io/badge/%EA%B2%8C%EC%9E%84%20%EC%A4%91%20%EA%B4%91%EA%B3%A0-0-ff3fa4">
</p>

> **딴짓** *명.* 해야 할 일 대신 하는 짓.
> **오락실** *명.* 동전 넣고 노는 곳. 여기선 동전도 필요 없다.

**딴짓오락실**은 딱 두 가지 상황을 위한 작은 웹 오락실입니다.

1. **쉬는 시간 5분** — 커피 한 잔 분량의 시간이 있고, 지라를 열 의지는 0일 때.
2. **모임** — 다들 테이블에 앉아 있고, 폰은 하나고, 누군가 *"뭐 하나 하자"* 라고 말했을 때.

실눈을 뜨고 보면 생산적이라고 우길 수 있는 "직장인 도구"도 몇 개 있습니다. 월급 시계, 점심 메뉴 룰렛, 그리고 커피 살 사람을 정하는 사다리.

회원가입 없음. 결제 없음. 소리 없음. 게임하는 화면엔 광고 없음. 그리고 **보스 키**가 있습니다. 우리는 직장이 있는 어른이니까요.

---

## 목차

- [오락기 목록](#-오락기-목록)
- [스크린샷](#-스크린샷)
- [보스 키™](#-보스-키)
- [절대 안 하는 것들](#-절대-안-하는-것들)
- [구조 (라고 부르기도 민망한)](#-구조-라고-부르기도-민망한)
- [빠른 시작](#-빠른-시작)
- [환경 설정](#%EF%B8%8F-환경-설정)
- [폴더 구조](#-폴더-구조)
- [테스트](#-테스트)
- [배포](#-배포)
- [문서 지도](#-문서-지도)
- [자주 묻는 질문](#-자주-묻는-질문)
- [로드맵 / 아직 모르는 것](#-로드맵--아직-모르는-것)
- [출처와 라이선스](#-출처와-라이선스)

---

## 🕹 오락기 목록

| | 게임 | 경로 | 분류 | 설명 | 서버 |
|---|---|---|---|---|---|
| 🕵️ | **라이어게임** | `/liar` | 모임용 | 폰 하나를 돌려 가며 제시어 확인. 라이어만 모른다. 토론하고, 지목하고, 공개. | ❌ |
| ⌨️ | **타자 속도 테스트** | `/typing` | 쉬는 시간용 | 한글 분당 타수와 정확도. 한 판에 5문장. | ❌ |
| 🔗 | **끝말잇기** | `/wordchain` | 쉬는 시간용 | 컴퓨터와 끝말잇기. 한 턴에 30초. 말문 막히면 끝. | ❌ |
| ⚽ | **선수 이름 맞추기** | `/players` | 쉬는 시간용 | 힌트를 한 줄씩 열면서 축구 선수 이름 추리. 110명. | ❌ |
| 💸 | **월급 시계** | `/salary` | 도구 | 오늘 번 돈이 초 단위로 올라간다. 정신 건강에 주의. | ❌ |
| 🍜 | **점심 메뉴 룰렛** | `/lunch` | 도구 | 링크 공유 → 각자 메뉴 입력 → 방장이 돌린다. 빠른 민주주의. | ✅ 유일하게 |
| 🪜 | **사다리·룰렛 내기** | `/ladder` | 도구 | "커피 누가 사?", "설거지 당번 누구?"를 사다리나 원판으로. | ❌ |
| 🧩 | **초성·속담 일일 퀴즈** | `/quiz` | 쉬는 시간용 | 하루 한 번 초성 하나, 속담 하나. 5번 안에 맞히기. | ❌ · *속담 검수 끝날 때까지 비공개* |

모든 게임에 `/<게임>/rules` 설명 페이지가 있고, 홈(`/`)은 **모임용 / 쉬는 시간용 / 도구** 세 갈래로 나눠 보여 줍니다.

<details>
<summary><b>아무도 안 물어본 게임 디테일</b> (클릭)</summary>

- **라이어게임** — 3~10명, 제시어 카테고리 10개(전부 직접 작성, 중복 없음). 변형 규칙: *바보 라이어*(라이어가 다른 제시어를 받아서 자기가 라이어인 줄 모름), *라이어 2명*(5명 이상). 토론 3분/5분 타이머. 라이어가 제시어를 맞히면 역전. 제시어 카드는 **누르고 있는 동안만 보입니다** — 손 떼면 바로 가려져서 옆 사람이 훔쳐볼 수 없어요.
- **타자 속도 테스트** — 한글을 두벌식 자판 누르는 순서로 풀어서 타수를 셉니다(Shift는 안 셈). 붙여넣기는 막았습니다. 당연히 누가 해 봤으니까요.
- **끝말잇기** — 두음법칙 허용. 첫 답에서는 "한 방 단어"를 금지해서 컴퓨터가 바로 털리지 않게 했습니다. 두 번째부터는? 마음대로.
- **선수 이름 맞추기** — 기회 5번, 힌트를 열면 1번 차감. 데이터는 Wikidata(CC0), 2026-12-08 기준. 선수는 이적하지만 데이터는 아직 안 합니다.
- **월급 시계** — 근무 시간에만 올라가고, 자정을 넘기는 야간 근무도 됩니다. 입력한 월급은 **브라우저 밖으로 나가지 않습니다.**
- **점심 메뉴 룰렛** — 방은 48시간 뒤 삭제. 욕설 필터 + IP당 요청 제한(하루 방 5개, 방당 메뉴 50개, 브라우저당 메뉴 5개, 메뉴 20자).
- **사다리·룰렛 내기** — 이름은 브라우저에만. 술·벌주·돈내기 문구는 일부러 넣지 않았습니다.

</details>

---

## 📸 스크린샷

<p align="center">
  <img src="docs/readme/home.jpg" width="200" alt="포털 홈">
  <img src="docs/readme/liar.jpg" width="200" alt="라이어게임: 누르고 있는 동안 제시어 보기">
  <img src="docs/readme/typing.jpg" width="200" alt="타자 결과: 분당 524타">
  <img src="docs/readme/wordchain.jpg" width="200" alt="끝말잇기 승리">
</p>
<p align="center">
  <img src="docs/readme/players.jpg" width="200" alt="선수 이름 맞추기: 힌트 1개 열림">
  <img src="docs/readme/salary.jpg" width="200" alt="월급 시계 결과 카드">
  <img src="docs/readme/ladder.jpg" width="200" alt="사다리 도구의 룰렛 방식">
  <img src="docs/readme/boss-sheet.jpg" width="200" alt="보스 화면: 아주 지루한 표">
</p>

<sub>모바일 크기(390×844), 프로덕션 빌드. 마지막 건 버그가 아닙니다. 기능입니다.</sub>

---

## 🫣 보스 키™

<p align="center">
  <img src="docs/readme/boss-key.svg" alt="Esc나 모서리 세 번 탭으로 게임이 표 화면으로 바뀐다" width="100%">
</p>

모든 오락실에는 비상구가 필요합니다. 여기는 이렇습니다.

| 트리거 | 환경 |
|---|---|
| <kbd>Esc</kbd> | PC |
| **같은 화면 모서리를 세 번 탭** | 모바일 |

화면이 순식간에 아주 재미없는 분기별 표로 바뀝니다. 같은 동작을 한 번 더 하면 돌아옵니다. 덕후를 위한 구현 잡지식:

- **상태가 그대로 남습니다.** 보스 화면은 페이지 이동이 아니라 게임 *위에* 덮는 모달 `<dialog>`입니다. 라이어게임 판도, 타자 기록도 그대로.
- **한글 입력기를 압니다.** 한글 조합 중에 누르는 <kbd>Esc</kbd>는 조합을 끝내는 키이기도 하죠. 조합을 끝낸 <kbd>Esc</kbd>는 무시해서, 글자 치다가 실수로 패닉 전환되지 않습니다.
- **버튼 위 탭은 안 셉니다.** 버튼·입력칸·링크 위의 모서리 탭은 무시하고, 세 번째 탭 뒤에 따라오는 click은 삼켜서 아래 게임이 눌리지 않게 합니다.
- **탭 제목 위장(선택).** 켜 두면 보스 화면이 떠 있는 동안 브라우저 탭 제목이 `문서1`이 됩니다. 아래 페이지가 제목을 바꾸려 해도 `MutationObserver`가 다시 덮어씁니다.
- **실제 회사 프로그램을 닮지 않았습니다.** 일부러요. 그냥 평범한 표입니다. 법적으로도, 사회적으로도 발뺌 가능.

로직은 [`src/lib/portal/boss.ts`](src/lib/portal/boss.ts)(순수 함수, 테스트 있음), 연결은 [`src/components/boss/BossKey.tsx`](src/components/boss/BossKey.tsx).

---

## 🚫 절대 안 하는 것들

할 일 목록이 아니라 제품 원칙입니다.

- **로그인 없음.** 여기엔 계정까지 만들 가치가 있는 게 없습니다.
- **결제, 구독, 확률형 뽑기 없음.**
- **소리 없음.** 모든 게임이 무음입니다. 끌 소리가 없어서 음소거 버튼도 없습니다.
- **게임 진행 화면, 보스 키 화면, 라이어게임 폰 넘기는 화면에는 광고 없음.** 광고는 결과·목록·설명 화면에만, 화면당 하나.
- **월급 입력값은 서버에 닿지 않습니다.** "저장 안 해요"가 아니라 아예 안 보냅니다.
- **추적 쿠키 없음, 사용자 식별값 없음.** 방문 측정은 자체 일 단위 집계: `(날짜, 페이지, 이벤트, 유입) → 횟수`. 끝.
- **외부 글꼴·이미지·CDN 없음.** 기기 글꼴만 씁니다.
- **콘텐츠는 직접 작성.** 라이어 제시어, 끝말잇기 단어, 타자 문장 — 남의 사전 파일을 긁어 오지 않았습니다.
- **DB는 점심 룰렛 방에만** (그리고 그걸 지키는 방문 집계·요청 제한).

---

## 🏗 구조 (라고 부르기도 민망한)

```mermaid
flowchart LR
    subgraph Browser["📱 브라우저 (거의 다 여기서)"]
        G["라이어 · 타자 · 끝말잇기<br/>선수 · 월급 · 사다리 · 퀴즈"]
        LS[("localStorage<br/>설정, 월급")]
        G <--> LS
    end

    subgraph Server["🖥 Next.js 서버"]
        API1["/api/lunch/rooms"]
        API2["/api/track"]
        F["욕설 필터<br/>+ 요청 제한 (IP 해시)"]
        DB[("node:sqlite<br/>ddanjit.db")]
        API1 --> F --> DB
        API2 --> DB
    end

    G -- "🍜 점심 룰렛 방만" --> API1
    G -- "일 단위 횟수, 식별값 없음" --> API2
```

- **프레임워크:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4
- **DB:** Node 내장 [`node:sqlite`](https://nodejs.org/api/sqlite.html). 파일 하나. ORM도, 드라이버도, Docker도 없습니다. 만료된 점심 방은 서버 시작 때 `src/instrumentation.ts`가 지웁니다.
- **결과 카드:** 브라우저의 `<canvas>`에 그려서 이미지로 저장 (`src/lib/card/`)
- **테스트:** Vitest. `src/lib/`의 순수 로직 옆에 `*.test.ts`

---

## 🚀 빠른 시작

**Node 24 이상**이 필요합니다(`.nvmrc`는 26. `node:sqlite` 때문).

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

<http://localhost:3000>을 열고, 바로 <kbd>Esc</kbd>를 눌러서 잘 되는지 확인하세요. 과학을 위해서.

---

## ⚙️ 환경 설정

개발 중에는 전부 비워도 됩니다. [`.env.example`](.env.example) 참고.

| 변수 | 용도 | 기본값 |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | 사이트 주소 (공유 링크, 메타데이터) | `http://localhost:3000` |
| `DATA_DIR` | SQLite 파일을 두는 폴더 | `./data` |
| `IP_HASH_SECRET` | 요청 제한용 IP 해시 비밀값. **운영에서 필수**, 16자 이상. `openssl rand -hex 32` | — |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | 애드센스 클라이언트 ID. 둘 다 있어야 광고 슬롯이 그려짐 | — |
| `NEXT_PUBLIC_ADSENSE_SLOT` | 애드센스 슬롯 ID | — |

`NEXT_PUBLIC_*` 값은 빌드 때 고정됩니다. 바꾸면 다시 빌드하세요.

### 스크립트

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm start` | 프로덕션 빌드 / 실행 |
| `npm run check` | **린트 → 타입 → 테스트 → 빌드.** CI가 정확히 이걸 돌립니다. |
| `npm test` | Vitest 한 번 |
| `npm run test:watch` | Vitest 감시 모드 |
| `npm run stats` | 로컬 DB의 방문 집계 출력 |

---

## 🗂 폴더 구조

```text
src/
├─ app/           # 라우트: /liar /typing /wordchain /players /salary /lunch /ladder /quiz
│                 #         + /about /privacy /terms /contact + /api/{lunch,track}
├─ components/    # 공통 UI (GameShell, AdSlot, ShareActions…) + 게임별 폴더
│  └─ boss/       # 🫣
├─ lib/           # 순수 로직, 게임별 폴더, 옆에 *.test.ts
│  └─ server/     # sqlite, 요청 제한, 욕설 필터, 신고, IP 해시
└─ content/       # 직접 쓴 데이터: 라이어 제시어, 끝말잇기, 타자 문장, 퀴즈, 선수
docs/             # 결정 기록, 명세, 모듈 사용법, 인수인계
deploy/           # PM2 설정
scripts/          # stats.ts
```

---

## 🧪 테스트

```bash
npm run check
```

테스트 파일 27개, 테스트 147개, 작성 시점 기준 전부 통과. 재밌는 부분을 다룹니다 — 한글 타수 계산, 끝말잇기 규칙, 모서리 탭 상태 기계, 사다리 1:1 대응, 욕설 필터 경계 사례(띄어쓰기 뒤에 숨은 것까지), 요청 제한, 한국 시간 날짜 계산.

헤드리스 Chrome(390×844, 1280×800)에서 직접 확인한 것: 보스 키 전환·복귀, 라이어게임 한 판 전체, 월급 시계가 네트워크로 아무것도 안 보내는 것, 점심 룰렛이 두 브라우저에서 같은 결과를 보여 주는 것, 설명 페이지 8개.

아직 확인 못 한 것: 실제 폰 터치, 실기기 한글 입력기, 카카오톡 인앱 브라우저, 광고를 켠 화면, 결과 카드 이미지 저장. 폰 가진 분들의 제보 환영합니다.

---

## 📦 배포

일부러 지루하게 갑니다. 머신 한 대, **PM2**가 포트 **3014**에서 `next start`, 앞에 **Caddy**. 설정은 [`deploy/ecosystem.config.cjs`](deploy/ecosystem.config.cjs). 운영에는 `IP_HASH_SECRET`과 쓰기 가능한 `DATA_DIR`이 필요합니다.

---

## 📚 문서 지도

| 문서 | 내용 |
|---|---|
| [`딴짓오락실 기획서 (서비스 B).md`](%EB%94%B4%EC%A7%93%EC%98%A4%EB%9D%BD%EC%8B%A4%20%EA%B8%B0%ED%9A%8D%EC%84%9C%20%28%EC%84%9C%EB%B9%84%EC%8A%A4%20B%29.md) | 기준 기획서 |
| [`docs/handoff.md`](docs/handoff.md) | 지금 상태. 이어서 작업한다면 이것부터. |
| [`docs/decisions.md`](docs/decisions.md) · [`docs/decisions/`](docs/decisions/) | 모든 "왜"에 번호를 붙여 둔 곳 (D1, D2, …) |
| [`docs/specs/`](docs/specs/) | 기능별 명세와 수용 기준 |
| [`docs/modules.md`](docs/modules.md) | 공통 모듈(광고, 결과 카드, 방문 측정, DB) 사용법 |

---

## ❓ 자주 묻는 질문

**이거 생산적인가요?**
아니요. 그게 핵심입니다. 이름을 다시 봐 주세요.

**타자 테스트는 왜 WPM이 아니라 "524타"예요?**
한글 타자는 단어가 아니라 분당 타수로 재는 게 전통이니까요. "가"는 ㄱ + ㅏ, 2타입니다. 계산은 [`src/lib/typing/`](src/lib/typing/)에.

**팀장님이 월급 시계를 볼 수 있나요?**
화면을 들여다보고 계신 게 아니라면요. 들여다보고 계신다면 — <kbd>Esc</kbd>.

**DB가 왜 파일 하나짜리 SQLite예요?**
서버가 필요한 게 48시간 뒤 자폭하는 점심 투표 하나뿐이라서요. 여기에 Postgres를 띄우면 그건 구조 요청입니다.

**왜 소리가 없어요?**
통계적으로 당신은 지금 사무실에 있습니다.

**멀티플레이는요?**
실시간 대전은 날짜 없는 v2 아이디어입니다. 지금의 멀티플레이 프로토콜은 "왼쪽 사람에게 폰 넘기기"입니다.

---

## 🗺 로드맵 / 아직 모르는 것

- [x] **2026-12-26** 오픈용 게임·도구 7개 준비
- [ ] 일일 퀴즈 — 속담 23개 검수 대기
- [ ] 도메인 + 애드센스
- [ ] 실기기 확인 (터치, 한글 입력기, 카카오톡 인앱 브라우저)
- [ ] 선택형 사이다 스토리 *(아이디어 단계)*
- [ ] 폰 하나로 하는 모임 게임 추가 *(아이디어 단계)*
- [ ] 실시간 멀티 대전 *(v2, 언젠가, 아마도)*

---

## 🙏 출처와 라이선스

- 선수 데이터: [Wikidata](https://www.wikidata.org/), CC0
- 그 밖의 모든 것(제시어, 문장, 문제, 이 README의 그림)은 이 프로젝트를 위해 직접 만들었습니다.
- 만든 곳: **Steady2Vivid** — 퇴근 후에 굴러가는 1인 스튜디오

아직 라이선스 파일이 없으므로 기본적으로 모든 권리를 보유합니다.

<p align="center">
  <sub>☕과 약간의 죄책감으로 만들었습니다. 이 README를 닫으려면 <kbd>Esc</kbd>.</sub>
</p>
