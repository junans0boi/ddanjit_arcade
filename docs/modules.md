# 공통 모듈 사용법 (v2)

기능 작업자의 안내서다. 제품은 `plan.md`, 모양은 `specs/design.md`, 기능별 내용은 `specs/<기능>.md`.

## 공유 파일 규칙
**자기 기능의 폴더와 페이지만 고친다.**

| 기능 | 고쳐도 되는 곳 |
| --- | --- |
| `<기능>` | `src/app/<기능>/`, `src/app/api/<기능>/`, `src/components/<기능>/`, `src/lib/<기능>/`, `src/content/<기능>/` |

그 밖은 모두 공유 파일이다. `globals.css`, `layout.tsx`, `lib/*.ts`, `lib/games.ts`, `components/*.tsx`, `components/office/`, `components/home/`,
정책 페이지, 설정 파일, `package.json`(의존성 추가 금지), 이 문서를 고치지 않는다. 필요한 변경은 보고에 적고, 급하면 자기 폴더 안에서 감싸 쓴다.
`games.ts`의 `open`은 통합 담당이 수용 기준을 확인한 뒤 켠다. 꺼져 있어도 주소로 바로 들어가 확인할 수 있다.

import는 앱·컴포넌트에서 `@/...`, `src/lib/` 안에서는 상대 경로에 `.ts`를 붙인다. 확인은 `npm run check`.

## 한 게임의 뼈대
`src/app/<기능>/page.tsx`와 `rules/page.tsx`는 이미 있다. 페이지는 서버 컴포넌트로 두고 화면은 클라이언트 컴포넌트로 만든다.

```tsx
"use client";
import { finishGame } from "@/components/attendance/attendance";
import { StampLine } from "@/components/attendance/StampLine";
import { GameShell } from "@/components/GameShell";
import { ShareActions } from "@/components/ShareActions";
import { track } from "@/lib/analytics/track";
import type { FinishResult } from "@/lib/attendance/attendance";

export function KaltoeGame() {
  const [result, setResult] = useState<FinishResult | null>(null);
  // 첫 조작에서 한 번:   track("start", "kaltoe");
  // 끝나는 순간 한 번:   setResult(finishGame("kaltoe")); // 기록이 있는 게임은 { best, lowerIsBetter }
  return (
    <GameShell title="칼퇴" rulesHref="/kaltoe/rules" tone="night" aside={<Guide />} guardExit={playing}>
      {result ? (
        <>
          {/* 결과를 가장 먼저, 크게 */}
          <ShareActions slug="kaltoe" text={"[딴짓오락실] 칼퇴 12호\n■■■■■■■■■□ 14걸음 (최단 12)\n1번 들킴\n더 빨리 나갈 사람?"} url="/kaltoe?d=12&s=14&c=1" />
          <StampLine />
        </>
      ) : (
        <Board />
      )}
    </GameShell>
  );
}
```

`finishGame`은 effect나 렌더가 아니라 **끝나는 동작의 처리 함수에서 한 번만** 부른다. 새로고침으로 결과를 되살릴 때는 부르지 않는다.

## 모듈

### `components/GameShell` — 화면 틀
| prop | 뜻 |
| --- | --- |
| `title`, `rulesHref` | 상단 한 줄(높이 3.5rem). `h1`은 여기 있으니 화면 안에서는 `h2`부터 쓴다 |
| `tone` | `"night"` 게임, `"day"` 읽고 입력하는 화면 |
| `aside?` | PC(1024px 이상)에서 판 오른쪽 20rem, 모바일에서 판 아래. 없으면 576px 한 단 |
| `guardExit?` | 참이면 뒤로 가기·홈·하는 법·새로고침 전에 묻는다. 잃을 것이 있는 동안만 켠다. 진행이 저장되면 켜지 않는다 |

폰에서 스크롤 없이 채우려면 판 높이를 `calc(100dvh - 3.5rem - 나머지)`에 맞춘다. 상태가 바뀌어도 GameShell을 같은 자리에 둔다(뒤로 가기 처리가 이어진다).

### `components/attendance/` — 도장과 최고 기록
- `finishGame(slug, { best?, lowerIsBetter?, stamp? })` → `{ stampedNow, best?, isNewBest }`. `complete` 측정까지 한다.
  - 도장은 `kaltoe`와 `nunchi`만 받는다. 다른 게임도 끝나면 부른다.
  - 지난 판은 `stamp: false`. 도장을 주지 않는다.
  - `isNewBest`는 첫 기록도 참, 같은 기록은 거짓. 기록으로 남기지 않을 판은 `best`를 넣지 않는다.
- `useAttendance()` → `{ today, dates, monthCount, doneToday } | null`. 서버 렌더와 첫 그리기에서는 null.
- `<StampLine />` 결과 아래에 놓는 한 줄. prop 없음.

### `lib/useToday`, `lib/time` — 날짜
- `useToday()` → `"2026-12-22" | null`. 화면을 켜 둔 채 자정이 지나면 바뀐다. 첫 그리기에서는 null.
- `kstDate(now?)`, `addDays(date, n)`, `daysBetween(from, to)`, `weekdayOf(date)`(월요일 0), `isDate(value)`.
- "하루"는 늘 KST이고 날짜는 `YYYY-MM-DD` 글로 다룬다. 화면에서 `new Date()`를 바로 그리지 않는다.

### `lib/pause` — 멈춤
보스 화면이 떠 있거나 탭이 숨으면 멈춤이다. 시간을 재거나 움직이는 화면은 반드시 따른다.
- `usePaused(): boolean`, `subscribePause((paused) => {})` → 해지 함수, `isPaused()`.
- `subscribePause`는 바뀔 때만 부른다. 시작할 때의 상태는 `isPaused()`로 본다. 시간은 멈춘 동안을 빼고 잰다.

### `lib/storage` — 브라우저 저장
```ts
const parse = (data: unknown) => (typeof data === "number" ? data : null); // 쓸 수 없으면 null
const [value, setValue, ready] = useStored("ddanjit:race", parse, 0);
```
- 값은 JSON으로 저장한다. `parse`와 초깃값은 컴포넌트 밖에 둔다. `setValue`는 값을 받는다(함수형 갱신 없음).
- 첫 그리기에서는 초깃값이고 `ready`가 false다. 저장값에 따라 화면이 달라지면 `ready`까지 기다린다.
- 처리 함수 안에서는 `readStored(key, parse, initial)`, `writeStored(key, value)`, `removeStored(key)`.
- 키는 `ddanjit:<기능>`. `ddanjit:v2`(출근부), `ddanjit:visit`, `ddanjit:disguise`는 공통이 쓴다. `localStorage`를 직접 부르지 않는다.

### `components/ShareActions` — 공유
`slug`, `text`(3~4줄, 주소 없이), `url`(사이트 안 주소), `card?`, `quiet?`(다른 주 단추가 있을 때). 기기 공유 창을 열고, 없으면 `text`와 주소를 복사한다. `share`·`save` 측정도 한다.
`card`는 `{ title, eyebrow?, score?, description? }`(`lib/card/layout`). 주면 "이미지로 저장"이 생긴다.

### `components/Modal` — 겹치는 창
`open`, `onClose`, `label`, `className?`. Esc는 이 창만 닫고 보스 화면을 열지 않는다. 겹치는 창은 모두 이것으로 만든다.

### `components/office` — 사무실 그림
```tsx
import { Bag, Desk, ExitDoor, Person, Plant } from "@/components/office";
<Person role="boss" facing="left" className="size-12" />            // HTML 안
<svg viewBox="0 0 336 448"><Desk x={56} y={112} width={56} height={56} /></svg> // 판 하나를 SVG로 그릴 때
```
- 모두 56×56 칸 하나를 채운다. 40px에서도 읽힌다. 낭독기에는 숨기므로 뜻은 글로 따로 적는다.
- `Person`: `role`(`me` 파란 옷·노란 넥타이, `boss` 회색 옷·빨간 넥타이, `staff`), `facing`(`up|down|left|right`), `color`(옷 색),
  `hasBag`, `walking`(다리 움직임, 멈춤이면 끈다).
- `ExitDoor`의 `open`은 문이 열린 모습. `Building`은 홈 전용이다.

### `lib/analytics/track` — 측정
게임은 `track("start", slug)`만 직접 부른다. 나머지는 공통이 보낸다. 입력값을 넣지 않는다. 모르는 이름은 서버가 400으로 거절한다.

### `lib/server/` — 서버
- `http`: `apiHandler`, `json`, `ApiError(status, code, message)`, `readJsonObject(request, maxBytes)`
- `db`: `getDb()`, `openDb(":memory:")`(테스트), `ensureSchema(db, name, ddl)`, `transaction(db, fn)`. 테이블 이름에 기능 접두어를 붙인다(`nunchi_votes`).
- `rate-limit`: `enforceIpLimit(request, "nunchi:vote", limit, { db })`. 입력을 검사한 뒤에 부른다. IP는 하루짜리 해시로만 다룬다.
- 서버가 멈춰도 화면은 동작해야 한다.
- 익명 집계의 본은 둘이다. `lib/nunchi/server.ts`(다음 날 공개)와 `lib/kaltoe/server.ts`(오늘 것도 바로, 테이블 `kaltoe_exits`, 제한 `"kaltoe:exit"`).
  둘 다 `ensureSchema` + `transaction` 안의 `enforceIpLimit` + `db`/`now` 주입이고, 10명 미만이면 `{ enough: false }`를 준다.
- 화면에서는 `useTally(date, isToday, out)`이 실패하거나 모자라면 `null`을 주고 `<Crowd tally mine isToday />`가 그린다.

### `lib/records`, `components/records` — 내 기록
- 홈의 "내 기록"은 `ddanjit:records` 장부를 읽는다. 칼퇴 기록은 30일, 눈치 답은 14일만 남으므로 날짜별 결과를 장부에 옮겨 적어 누적한다.
- 옮겨 적는 때는 홈을 열 때와 `finishGame("kaltoe" | "nunchi")`다(`requestRecordsSync`). 타자는 새 최고 기록 때 `rememberTyping`으로 타수와 정확도를 적는다.
- 그 밖의 키: `ddanjit:salary-hide`(금액 가리기), `ddanjit:race`(마지막 경주표, 다시 보기용).

### `components/PolicyPage` — 하는 법·정책
`title`, `back?`(하는 법은 `"/<기능>"`), 본문은 `h2`, `p`, `ul`.

## 색과 단추
| 쓰임 | 클래스 |
| --- | --- |
| 바탕에 맞춰 바뀌는 색 | `bg-bg`, `bg-surface`, `text-fg`, `text-muted`, `border-line`, `text-danger-ink`, `text-exit-ink` |
| 늘 같은 색 | `ink`, `night`, `lamp`, `danger`, `exit`, `floor`, `desk` (`bg-lamp`처럼) |
| 주 단추(화면에 하나) / 보조 | `btn-primary` / `btn-secondary` |
| 입력칸 / 살짝 다른 면 | `field` / `card`(겹치지 않는다) |
| 제목·숫자 글꼴 | `font-display`. 한 굵기뿐이라 `font-bold`를 함께 쓰지 않는다 |

`tone="night"` 안에서는 위 첫 줄의 색이 저절로 바뀐다. 밤 화면에 `text-ink`나 `text-white`를 직접 쓰지 않는다. `lamp`·`floor` 위 글자는 `text-ink`.
`danger`와 `exit`는 면 색이다. 글자에는 `-ink`가 붙은 것을 쓴다.

움직임 줄이기 설정은 CSS 애니메이션·전환을 전역에서 끈다. JS로 움직이는 화면은 직접 확인한다.

## 검색과 미리보기
페이지마다 `metadata`에 `title`(이름만), `description`, `alternates.canonical`을 적는다. 게임 폴더마다 `opengraph-image.png`(1200×630)와
`.alt.txt`가 있다. 그림은 임시 화면을 브라우저로 찍어 만든 고정 그림이다(D30). `openGraph`를 직접 쓰면 공통 값이 통째로 바뀌므로
쓸 때는 `lib/site`의 `OPEN_GRAPH`를 함께 펼친다. 도전 링크의 제목과 설명은 `lib/share/challenge`가 주소 값으로 만든다(칼퇴, 타자).
홈 화면 추가 설정은 `app/manifest.ts`다. 광고(`AdSlot`)는 새로 넣지 않는다(D27).
