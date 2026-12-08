# 공통 모듈 사용법

## 작업 규칙
- 앱·컴포넌트는 `@/...`, `src/lib/` 안에서는 상대 경로에 `.ts`.
- 페이지는 `<GameShell title="…" rulesHref="/x/rules">`로 감싼다. 설명 페이지는 `<PolicyPage title="…">`.
- 푸터, pageview 측정, 보스 키는 루트 레이아웃에 있다. `metadata.title`은 이름만.
- 색은 `bg-surface`, `text-text-muted`, `text-accent`, `text-danger`, `text-success`, `border-border`.
  버튼·상자·입력은 `btn-primary`, `btn-secondary`, `card`, `field`.
- 아래 파일은 공유 파일이라 기능 브랜치에서 고치지 않는다: `package.json`(의존성 추가 금지), `globals.css`,
  `layout.tsx`, `lib/games.ts`, `lib/analytics/events.ts`, 정책 페이지, 설정 파일. 필요하면 이슈에 적는다.
- 확인: `npm run check`

## 모듈
| 모듈 | 내용 |
| --- | --- |
| `lib/time.ts` | `kstDate(now?)` |
| `lib/analytics/track.ts` | `track("start" \| "complete", slug)`. 입력값·방 ID를 넣지 않는다 |
| `components/ShareActions.tsx` | `card`(`lib/card/layout.ts`의 `CardSpec`), `shareUrl`, `shareText`, `resultText`, `fileName`, `slug` |
| `components/CopyButton.tsx` | 글·링크 복사 |
| `components/AdSlot.tsx` | 결과·목록·설명 화면에 `<AdSlot />` |
| `lib/server/` | `db`(getDb, openDb, ensureSchema, transaction), `http`(apiHandler, json, ApiError, readJsonObject), `identity`(newToken, sha256, tokenMatches, clientIpHash), `rate-limit`(enforceIpLimit), `profanity`(assertClean), `reports` |

DB 테이블 이름에는 기능 접두어를 붙인다(예: `lunch_rooms`).
