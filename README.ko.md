<p align="center"><img src="docs/readme/hero.jpg" alt="퇴근 건물이 보이는 딴짓오락실 첫 화면" width="100%"></p>

<p align="center"><a href="README.md">English</a> · <b>한국어</b></p>

# 딴짓오락실

**하루 한 판, 칼퇴하고 가세요.** 로그인 없이 브라우저에서 바로 하는 직장인용 오락실입니다. 소리는 나지 않습니다.

## 할 수 있는 것

| | 콘텐츠 | 한 줄 | 시간 |
|---|---|---|---|
| 오늘 | **칼퇴** `/kaltoe` | 부장님 눈을 피해 가방을 챙겨 나가는 퍼즐. 모두 같은 판, 매일 0시에 새 판 | 2~3분 |
| 오늘 | **눈치** `/nunchi` | 내 답을 고르고, 다수의 답을 맞힌다. 결과는 다음 날 | 10초 |
| 같이 | **라이어게임** `/liar` | 폰 하나로 3~10명 | 5~10분 |
| 같이 | **퇴근 레이스** `/race` | 꼴찌가 오늘 당번. 30명까지, 다시 보기 | 30초 |
| 잠깐 | **타자** `/typing` | 문장 세 개로 재는 내 손가락의 직급 | 1분 |
| 잠깐 | **월급 시계** `/salary` | 오늘 번 돈이 실시간으로 오른다 | 켜 두기 |

칼퇴나 눈치를 하나 끝내면 홈 건물에서 오늘 창문의 불이 꺼집니다. 연속 기록은 없습니다. 휴가 다녀와도 잃을 것이 없습니다.

<p align="center">
  <img src="docs/readme/kaltoe.jpg" width="24%" alt="칼퇴 판">
  <img src="docs/readme/nunchi.jpg" width="24%" alt="눈치 질문">
  <img src="docs/readme/race.jpg" width="24%" alt="퇴근 레이스">
  <img src="docs/readme/salary.jpg" width="24%" alt="월급 시계">
</p>

## 보스 키

<kbd>Esc</kbd>를 누르거나 화면 모서리를 빠르게 세 번 두드리면 재미없는 표가 덮습니다. 같은 동작을 다시 하면 하던 판 그대로 돌아옵니다.

## 하지 않는 것

- 로그인, 결제, 채팅, 개인정보 수집
- 월급 시계에 넣은 값 보내기. 이 브라우저에만 남습니다.
- 게임 중 광고. 지금은 광고가 모두 꺼져 있습니다([D27](docs/decisions.md)).

## 실행

Node 24 이상이 필요합니다.

```bash
npm install
```

```bash
npm run dev
```

| 명령 | 하는 일 |
|---|---|
| `npm run check` | 린트, 타입, 테스트, 빌드 |
| `npm run stats` | 익명 집계 보기 |

환경변수는 [`.env.example`](.env.example)에 설명이 있습니다. 운영에서는 `IP_HASH_SECRET`(16자 이상)이 없으면 API가 동작하지 않습니다.

## 만든 방식

Next.js 16, React 19, Tailwind 4. 데이터베이스는 Node에 든 `node:sqlite` 파일 하나입니다. 눈치 투표 수와 익명 방문 집계만 저장하고, 서버가 멈춰도 눈치 말고는 모두 할 수 있습니다.

| 문서 | 내용 |
|---|---|
| [기획서](docs/plan.md) | 무엇을 왜 만들었나, 성공과 중단 기준 |
| [이어서 작업하기](docs/handoff.md) | 지금 상태와 다음 할 일 |
| [사람이 할 일](docs/human-todo.md) | 출시 전에 직접 해야 하는 일 |
| [결정 기록](docs/decisions.md) · [명세](docs/specs/) · [조사](docs/research/) · [공통 모듈](docs/modules.md) | |

## 출처와 권리

질문, 제시어, 문장, 퍼즐, 그림은 모두 직접 만들었습니다. 라이선스 파일이 없으므로 모든 권리를 가집니다. 만든 곳은 STEADY TO VIVID STUDIO입니다.
