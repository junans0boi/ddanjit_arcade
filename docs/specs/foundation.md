# 공통 기반 명세

디자인은 `design.md`, 제품은 `../plan.md`.

## 없앨 것
quiz, wordchain, players, lunch, ladder의 화면·로직·데이터·API·테스트, 하루 3개 퀘스트와 전체 화면 축하. 쓰는 곳이 없어진 서버 모듈도 지운다.
DB, 요청 제한, IP 해시, HTTP 도우미는 남긴다.

## 만들 것 (기능 작업들이 기대는 약속)
- **게임 목록 하나**: `lib/games.ts`에 `slug, href, title, summary, section("today"|"together"|"quick"), open`. 측정 허용 목록과 홈, 사이트맵이 모두 여기서 나온다.
- **출근부** `lib/attendance/`(순수) + `components/attendance/`: 저장 키 `ddanjit:v2`. 칼퇴나 눈치 중 하나를 끝낸 KST 날짜를 남긴다.
  - `finishGame(slug, { best?, lowerIsBetter? })` → `{ stampedNow: boolean, best?: number, isNewBest: boolean }`. 측정 `complete`도 보낸다. 화면을 덮지 않는다.
  - `useAttendance()` → `{ today, dates, monthCount } | null`
  - `<StampLine />`: 결과 화면 안에 놓는 한 줄(작은 창문의 불이 꺼지는 연출 + "이번 달 N일 칼퇴")
- **멈춤** `lib/pause.ts`: 보스 화면이 뜨면 멈춤, 닫히면 재개. `usePaused(): boolean`, `subscribePause(fn)`. `document.hidden`도 멈춤으로 본다.
- **저장** `lib/storage.ts`: `useStored(key, parse, initial)`. 저장이 막힌 브라우저에서도 이번 방문 동안 동작한다. 서버 렌더와 어긋나지 않는다.
- **사무실 그림** `components/office/`: `Person`(role: me|boss|staff, 방향, 색), `Desk`, `Plant`, `Bag`, `ExitDoor`, `Building`. 모두 SVG.
- **`GameShell`**: `title, rulesHref, tone("night"|"day"), aside?, children`. 상단 한 줄(뒤로, 제목, 하는 법). `guardExit`가 참이면 나가기 전에 확인한다(뒤로 가기 포함).
- **공유** `ShareActions`: 기기 공유 창 → 안 되면 복사. 글 3~4줄과 링크 하나. 카드 이미지는 새 디자인으로 다시 그린다. 카드 창이 떠 있을 때 Esc는 그 창만 닫는다.
- **측정 추가**: `first`(이 브라우저 첫 방문), `return7`(첫 방문 뒤 1~7일 안 다른 날에 처음 다시 옴, 한 번만). 식별값 없이 개수만. `npm run stats`에 완주율, 공유율, 7일 재방문율을 보인다.
- **홈**: 건물 장면 + 오늘의 칼퇴 한 버튼 + 눈치 한 줄 + 같이(2) + 잠깐(2). 모바일 첫 화면에 칼퇴 버튼과 눈치가 보인다.
- **자리 페이지**: `/kaltoe`, `/nunchi`, `/race`와 각 `/rules`를 최소 내용으로 만들어 기능 작업이 채우게 한다.
- **검색·미리보기**: 파비콘, 공통 OG 이미지, robots, sitemap, 페이지별 설명.
- **정책 페이지**: 현재 기능에 맞게 고친다(눈치 집계, IP 해시 하루 보관, 브라우저 저장, 광고는 아직 없음, 파기 방법, 보호책임자 = 운영자 표기, 만 14세 미만 정보를 모으지 않음).

## 수용 기준
- [ ] `npm run check` 통과, 삭제한 경로는 404, 남은 import 없음
- [ ] 보스 키 전환·복귀가 되고 `usePaused`가 바뀐다. 카드 창에서 Esc를 눌러도 보스 화면이 열리지 않는다
- [ ] 375×812와 1280×800에서 홈이 가로로 넘치지 않는다
- [ ] 도장을 받으면 홈 건물의 오늘 창이 꺼진다
- [ ] `/api/track`이 없는 게임 이름을 받아 집계를 늘리지 않는다
