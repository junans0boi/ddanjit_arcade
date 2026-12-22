# 작업 지도

공통(C1~C5, 완료) → 아래 다섯 작업은 파일이 겹치지 않아 동시에 진행한다 → 통합 → `games.ts` 열기

| 브랜치 | 작업 | 소유 경로 | 급함 |
| --- | --- | --- | --- |
| `feat/liar` | B2 | `app/liar`, `lib/liar`, `content/liar`, `components/liar` | 12/26 |
| `feat/portal` | B1 | `app/page.tsx`, `components/boss`, `components/portal`, `lib/portal` | 1/23 |
| `feat/daily` | B3 B4 B5 | `app/{quiz,salary,typing}`, `lib/…`, `content/…`, `components/…` (같은 이름) | 1/23~30 |
| `feat/word-games` | B7 B9 | `app/{wordchain,players}`, 같은 이름의 `lib`·`content`·`components` | 2/20~27 |
| `feat/tools` | B6 B8 | `app/{lunch,ladder}`, `app/api/lunch`, 같은 이름의 `lib`·`components` | 2/13~20 |

통합 순서: liar → portal → 나머지. 병합 때마다 `npm run check`와 화면 확인.
