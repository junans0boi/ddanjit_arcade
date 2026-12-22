# 해외 미니게임·쉬는 시간 서비스 조사

조사일 2026-12-22. 목적: 딴짓오락실(비로그인·무료·광고 수익)의 콘텐츠와 재방문·공유 구조를 근거로 정하기.
첫 질문은 **"2026년에도 먹히는가"**다.

## 읽는 법

- **[확인]** 원문 페이지를 열어 읽었다. 그 페이지의 주장이 사실이라는 뜻은 아니어서 자체 발표·추정·2차 보도는 따로 적었다.
- **[미확인]** 검색 결과 요약만 봤거나 원문이 열리지 않았다. 단독 근거로 쓰지 않는다.
- **[해석]** 위 사실에서 끌어낸 판단이다.
- 본문은 대부분 추출 도구로 읽었다. 외부에 인용할 때는 원문을 다시 본다.
- 방문 수는 Semrush **추정치**다. 이용자 수가 아니며 월별 오차가 클 수 있다.

## 1. 결론

1. **형식은 2026년에도 통한다.** 7월에 나온 일일 퀴즈 Krillion은 제작자 말로 하루 600만 명이 한다. Contexto, Worldle, skribbl.io, Gartic Phone도 매달 수백만~천만 회대 방문이 추정된다.
2. **흔한 복제품이 통한다는 근거는 없다.** AI로 만들기가 쉬워져 itch.io의 새 게임 페이지는 두 달 만에 두 배가 됐지만 다운로드·구매는 두 배가 되지 않았다.
3. 재방문의 최소 단위는 **모두에게 같은, 몇 분짜리 문제**다. 공유의 핵심은 단체 대화방에서 답을 비교하는 재미다.
4. 연속 기록은 효과와 부담이 함께 있다. **하루 한 판이면 인정하고, 빠져도 회복**되게 한다.
5. 검색 유입에만 기대면 위험하다. 살아 있는 서비스들은 직접 방문 비중이 크다.
6. 무료 게임 사이트 불만에는 게임을 끊는 광고가 반복해서 나온다.

**현재 구현과 부딪히는 점:** 지금은 세 게임을 다 해야 도장을 받고, 하루 빠지면 연속 일수가 0이 된다(`src/lib/quest/`, D21).

## 2. 2026년에도 먹히는가

판정 기준: 2026년 활동 증거가 있고 비교할 수치가 있을 때만 상승·하락으로 적었다. 최근 석 달만 있으면 "유지(단기)"로 적고 장기 추세는 불명으로 둔다.

| 서비스 | 전성기 | 2026년 활동 증거 | 판정 | 유형 |
| --- | --- | --- | --- | --- |
| **Krillion** | 지금(2026-07 출시) | 하루 600만 명(제작자 주장) [1] | **상승**, 지속성 불명 | 일일 형식이나 아직 유행 단계 |
| **Wordle** | 화제는 2022-03, 연간 판수는 2024년 | 2025년 42억 판, 2024년 53억보다 약 21% 적음. 2026년 판수 없음 [2] | **하락하지만 매우 큼** | 유행 뒤 습관으로 정착 |
| **NYT Games 전체** | 불명 | 2025년 112억 판, 2026-01 새 게임 Crossplay [3] | **유지로 보임**, 2026년 수치 없음 | 습관형 묶음 |
| **LinkedIn Games** | 불명 | 2026년에 새 게임 3종. 다음 날 재방문 84%(2025-03)→86%(2026-03) 자체 발표 [4] | **유지~상승** | 습관형(인맥 기반) |
| **neal.fun** | 작품마다 정점 | 9월 1,273만→11월 2,233만 방문 [5] | **단기 상승** | 작품별 유행 + 사이트 단골 |
| **Worldle(Teuteuf)** | 불명 | 9월 690만→11월 762만 [6] | **단기 상승**, 장기 불명 | 습관형 |
| **Contexto** | 브라질은 2022년 출시 직후 | 9월 267만→11월 312만 [7] | **유지(단기)** | 유행 뒤 습관 |
| **Semantle** | 정점 하루 약 25만 IP | 9월 22만→11월 77만 [8] | **활동 있음, 추세 불명**(변동이 너무 큼) | 소수 단골형 |
| **Bandle** | 불명 | 9월 285만→11월 197만 [9] | **단기 하락**, 장기 불명 | 습관형 |
| **Clues by Sam** | 불명 | 9월 198만→11월 201만 [10] | **유지(단기)** | 습관형 |
| **Human Benchmark** | 불명 | 9월 280만→11월 386만 [11] | **활동 있음**, 장기 불명 | 가끔 찾는 도구형 |
| **GeoGuessr** | 불명 | 9월 2,193만→11월 2,080만 [12] | **유지(단기)** | 취미·경쟁형 |
| **skribbl.io** | 불명 | 9월 909만→11월 1,088만 [13] | **유지~상승** | 모임 때 찾는 형 |
| **Gartic Phone** | 2020-12 출시 뒤 큰 인기 | 9월 1,011만→11월 972만, 평균 27분 [14] | **유지(단기)** | 모임 때 찾는 형 |
| **Poki** | 불명 | 9월 1.78억→11월 2.00억 [15] | **유지~상승** | 대형 목록형 |
| **CrazyGames** | 불명 | 9월 1.27억→11월 1.30억 [16] | **유지** | 대형 목록형 |
| **사무실 위장형** | 불명 | 원래 Can't You See I'm Busy 주소는 다른 블로그가 됨 [17]. 2026년 흥행작을 찾지 못함 | **불명** | 콘셉트성 화제로 보임 |
| **itch.io 소형 게임** | 해당 없음 | 새 게임은 두 배, 다운로드·구매는 두 배 아님 [18] | **공급 급증**, 개별 게임은 불명 | 대부분 일회성 |

[1] https://www.euronews.com/2026/12/05/krillion-whos-playing-the-online-trivia-game-thats-blowing-up-the-internet
[2] https://www.amediaoperator.com/analysis/wordle-tv-show-new-york-times-games-jonathan-knight/ (화제 정점은 https://en.wikipedia.org/wiki/Wordle)
[3] https://ny1.com/nyc/all-boroughs/ap-top-news/2026/01/21/this-just-in-from-the-new-york-times-its-first-2-player-game-and-an-evolving-business-model
[4] https://news.linkedin.com/2025/linkedin-announces-zip- , http://www.pocketgamer.biz/linkedin-launches-new-logic-puzzle-game-patches/ , https://socialmediatoday.com/news/linkedin-adds-ninth-in-stream-game/875119 (LinkedIn은 이용자 수를 공개하지 않음)
[5] https://nl.semrush.com/website/neal.fun/overview
[6] https://www.semrush.com/website/worldle.teuteuf.fr/overview/
[7] https://www.semrush.com/website/contexto.me/overview/
[8] https://www.semrush.com/website/semantle.com/overview/
[9] https://www.semrush.com/website/bandle.app/overview/
[10] https://www.semrush.com/website/cluesbysam.com/overview/
[11] https://www.semrush.com/website/humanbenchmark.com/overview/
[12] https://www.semrush.com/website/geoguessr.com/overview/
[13] https://www.semrush.com/website/skribbl.io/overview/
[14] https://www.semrush.com/website/garticphone.com/overview/
[15] https://www.semrush.com/website/poki.com/overview/ , 월 1억 명은 자체 발표 https://poki.com/blog/2025-at-poki-a-year-in-review
[16] https://www.semrush.com/website/crazygames.com/overview/
[17] https://cantyouseeimbusy.com/tentang-kami/
[18] https://www.invenglobal.com/articles/28077/6000-new-itchio-game-pages-created-daily-but-gamers-arent-buying

모두 [확인].

**전년 비교는 약하다.** 검색 요약에 남은 2025년 11월 Semrush 값은 skribbl.io 약 716만, Contexto 약 232만이었다 [미확인]. 그대로면 1년 새 각각 약 52%, 34% 늘었다. 다만 2025년 페이지를 열지 못했고, 추정 방식이 바뀌었을 수도 있어 "장기 상승"으로 확정하지 않았다.

### 우리 콘텐츠에 옮기면

해외 근거만으로 본 것이다. 한국 수요는 별도로 확인해야 한다. [해석]

| 우리 콘텐츠 | 비슷한 서비스의 2026년 상태 | 판단 |
| --- | --- | --- |
| 일일 퀴즈 | Krillion 상승, Worldle·Contexto·Clues by Sam 활동 중 | **가장 근거가 강함.** 단, 초성 맞히기만으로 새로움이 충분한지는 미지수 |
| 라이어게임 | skribbl.io·Gartic Phone이 큰 규모로 유지 | 모임 게임 수요는 있음. 매일 재방문용은 아님 |
| 타자 테스트 | Human Benchmark 활동 중 | 가끔 찾는 도구. 어제의 나와 비교하면 보완 가능 |
| 선수 맞추기 | 지식 추리형 일일 게임이 활동 중 | 하루 한 명, 모두 같은 문제로 바꾸면 근거가 강해짐 |
| 끝말잇기, 사다리, 점심 룰렛, 월급 시계 | 이번 조사에 직접 비교할 자료 없음 | 불명 |
| 보스 키 | 2026년 성공 근거 없음 | 소개 문구와 재미로만 사용 |

## 3. AI로 누구나 만드는 시대

### 확인한 사실

- itch.io의 새 게임 페이지는 8월 초 하루 약 3,000개에서 10월 말 6,000개 이상이 됐다. itch.io는 다운로드와 구매는 두 배가 되지 않았다고 밝혔다. [확인] https://www.invenglobal.com/articles/28077/6000-new-itchio-game-pages-created-daily-but-gamers-arent-buying
- 같은 기사가 전한 Steam 연구에서 AI 사용을 밝힌 게임이 후기 100개에 도달한 비율은 그렇지 않은 게임의 55% 수준이었다. AI가 원인이라는 뜻은 아니다.
- NYT 게임 책임자는 AI 도구 덕분에 게임 제안이 최근 6개월 사이 크게 늘었고, 만들기는 쉬워졌지만 눈에 띄기는 더 어려워졌다고 말했다. [확인] https://fortune.com/2026/12/06/krillion-wordle-daily-brain-games/
- 같은 기사에서 한 투자자는 화제성과 지속성은 다르다며, 빨리 식은 예로 HQ Trivia를 들었다.
- Google 검색에서 언론·출판 사이트로 가는 방문은 2025년 11월까지 1년간 세계적으로 약 3분의 1 줄었다는 Chartbeat 자료가 있다. 반면 Similarweb은 미국 상위 4만 개 사이트에서 2.5% 감소로 봤다. 한 매체 대표는 설명·방법 안내 글의 타격이 크다고 했다. [확인] https://pressgazette.co.uk/publishers/search-isnt-dead-its-fragmenting-how-to-manage-google-traffic-decline/ — 게임 사이트 자료는 아니다.

### 살아남은 소형 사이트의 차이 [해석]

통제된 비교 연구는 찾지 못했다. 아래는 사례에서 반복된 특징이다.

1. **한 문장으로 다른 점이 보인다.** Krillion은 "맞히되 남들이 안 쓴 답", Bandle은 "악기를 하나씩", Contexto는 "뜻이 가까운 순위". 흔한 규칙에 그림만 바꾼 것이 아니다.
2. **답을 비교하는 대화가 남는다.** Krillion은 모두 같은 7문제를 풀고 단체 대화방에서 답을 비교한다. 점수보다 "넌 뭐라고 썼어?"가 이야깃거리다.
3. **사람들이 주소나 즐겨찾기로 바로 온다.** 직접 방문 비중은 neal.fun 54%, Clues by Sam 57%, skribbl.io 52%, Semantle 50%, Worldle 42%, Contexto 40%다(Semrush, 일부는 PC 기준).
4. **계속 새 문제를 낸다.** 직접 고르고 검수한 문제가 신뢰를 만든다. Bandle 제작자는 모든 곡을 직접 고른다.
5. **AI를 썼느냐가 갈림길은 아니다.** Krillion은 답 채점에 AI를 쓴다. [확인] https://theweek.com/culture-life/games/krillion-and-the-daily-trivia-games-drawing-in-younger-fans
6. **작은 결과가 보통이다.** AI로 만든 일일 수수께끼 The Sphinx Riddle은 이용자 1,000명 사례로 소개됐다. TikTok 사진 묶음이 가장 나은 통로였고 X·페이스북·인스타그램·유튜브는 효과가 거의 없었다. [확인, 2025-08] http://www.pocketgamer.biz/how-a-solo-creator-scaled-a-daily-game-to-1000-users-without-writing-a-single-line-of-code/

**우리에게 필요한 질문:** "딴짓오락실에서만 되는 한 가지는 무엇인가?" 현재 7개 게임은 다른 곳에도 있는 형식이고, 모아 둔 것만으로는 이유가 약하다. 가장 유망한 방향은 **직장인이 공감하는 한국어 문제 + 남과 답을 비교하는 재미**다. 예: 모두 같은 질문에 남들이 덜 고른 답을 쓰기. 단, Krillion의 문제·점수 구성·바다 표현을 옮기지 않고, 답을 서버에 모아야 하므로 현재 "DB는 점심 룰렛만" 원칙을 바꿔야 하는지 먼저 정한다.

## 4. 서비스별 구조

| 서비스 | 핵심 루프·한 판 | 재방문 장치 | 공유 장치 |
| --- | --- | --- | --- |
| Krillion | 모두 같은 7문제, 문제당 25초(최대 약 3분). 드문 정답일수록 높은 점수 | 매일 새 문제, 주제별 추가 판 | 단체 대화방에서 점수·답 비교 |
| Wordle | 모두 같은 단어 하나. 제작 의도는 하루 약 3분 | 하루 한 판, 통계·연속 기록 | 답을 숨긴 색 칸 |
| LinkedIn Games | 짧은 논리·단어 퍼즐 | 연속 기록, 알림 구독, 매일 오면 추가 퍼즐, 순위 | 점수 공유·도전. 기본 비공개 |
| neal.fun | 작품마다 다른 장난감형 실험 | 뚜렷한 일일 장치는 확인 못함 | 작품의 화제성 |
| Human Benchmark | 능력 하나 측정. 5번 클릭 뒤 저장 권유 | 내 기록 추적 | 확인 못함 |
| Worldle | 국가 윤곽 6번 안에 맞히기 | 매일 자정, 연속 기록 달력, 리그 | 답을 숨긴 색 칸 |
| Semantle | 뜻이 가까운 단어 찾기, 매우 어려움 | 일일 문제 | 가족·친구와 함께 풀기 |
| Contexto | 순위로 단어 찾기. 제작자 추정 10~15분 | 일일, 지난 게임, 무제한 | 이모지식 요약 |
| Bandle | 악기를 하나씩 들려주는 노래 맞히기 | 일일, 지난 7일 | 방송인·커뮤니티 |
| GeoGuessr | 거리 사진으로 위치 맞히기 | 경쟁·일일 챌린지 [미확인] | 대결·파티 [미확인] |
| Can't You See I'm Busy | 업무 문서처럼 보이는 아케이드 | 확인 못함 | 콘셉트의 화제성 |
| Gartic Phone | 문장→그림→추측을 잇고 마지막에 비교 | 모임 | 초대, 방송 |
| skribbl.io | 그림 맞히기. 2~10라운드, 2~20명 | 모임 | 비공개 방 초대 링크 |

확인한 서비스 화면: https://worldle.teuteuf.fr/ , https://contexto.me/en/ , https://bandle.app/menu , https://humanbenchmark.com/tests/reactiontime , https://skribbl.io/

## 5. 재방문

### 하루 한 문제

- Wordle 제작자는 하루 3분이면 되는 게임을 원했다. [확인] https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success
- 모두 같은 단어를 푸는 점을 중요하게 봤고, 앱·푸시 알림·백엔드 없이 운영했다. [확인] https://techcrunch.com/?p=2256733
- 반례: Contexto는 무제한과 지난 게임, Bandle은 지난 7일을 함께 둔다.
- [해석] 대표 문제 하나는 고정하고, 더 하고 싶은 사람에게 지난 문제나 다른 게임을 준다. "하루 한 판" 자체의 효과를 따로 잰 실험은 찾지 못했다.

### 연속 기록의 효과

- 일곱 연구에서 이어진 기록을 보여주면 끊긴 기록을 보여줄 때보다 이후 참여가 높았다. **복구할 수 있으면 끊김의 악영향이 줄었다.** [확인, 초록] https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb
- Duolingo는 기록 유지 조건을 일일 목표에서 **수업 하나**로 낮춘 A/B 실험에서 14일 유지율이 상대적으로 3.3%, 일일 활성 학습자가 1% 늘었다고 밝혔다. 일일 목표 달성자는 줄었다. [확인, 자체 발표] https://blog.duolingo.com/improving-the-streak
- 보호권을 두 개까지 허용하자 일일 활성 학습자가 상대적으로 0.38% 늘었다. [확인, 자체 발표] https://blog.duolingo.com/how-duolingo-streak-builds-habit/
- 로그인·알림이 있는 학습 앱의 결과다. 방향만 참고한다.

### 연속 기록의 부담

- WSJ 기사에는 55일 기록을 잃고 운 사람, 비행기 와이파이 탓에 기록을 잃은 사람, 매일 오후 4시 알람을 맞추는 사람이 나온다. [확인, 사례] https://www.tovima.com/wsj/inside-the-high-stakes-world-of-keeping-wordle-streaks-alive/amp/
- 한 연구 참가자의 59%가 앱 기록을 지키려고 일부러 무리한 적이 있다고 답했다. [확인, 기사 경유] https://www.yahoo.com/lifestyle/keeping-up-wordle-snapchat-connections-streak-195016931.html
- 2024-10-15 하루에 Wordle 연속 기록 약 560만 개가 끊겼다. [확인, NYT 자료] https://www.aol.com/exclusive-wordle-puzzle-ended-5-013624721.html
- [해석] 성공이 아니라 **참여**를 기준으로 삼는다. 직장인은 주말·휴가에 빠지기 쉬우므로 "이번 주 며칠, 모두 며칠"이 더 맞아 보인다. 직접 검증한 자료는 없다.

### 비교 대상

- LinkedIn에는 지인 순위와 회사·학교 평균 순위가 있다. 회사는 직원 500명 이상이어야 한다. [확인] https://www.linkedin.com/help/linkedin/answer/a6863543
- 점수는 기본 비공개이고 지인 순위는 참여를 선택해야 보인다. [확인] https://www.linkedin.com/help/linkedin/answer/a6284860

## 6. 공유

- Wordle의 답 숨긴 표시는 뉴질랜드 이용자가 만들었고 제작자가 기능으로 넣었다. 제작자는 홍보처럼 보일까 봐 링크를 뺐다. [확인] https://slate.com/culture/2022/01/wordle-game-creator-wardle-twitter-scores-strategy-stats.html
- 이용자가 200만 명 가까울 때 트위터 공유는 약 10만 건이었다. 많은 사람이 가족·친구 대화방에서 나눴다. [확인] https://techcrunch.com/?p=2256733
- 공개 트윗이 크게 줄어든 뒤에도 NYT 게임 책임자는 WhatsApp 같은 대화방 공유가 꾸준하다고 말했다. [확인, 2022-09 회사 발언] https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html
- 2026년 Krillion도 대화방 입소문이 성장의 큰 동력으로 보도됐다. [확인] 위 Euronews
- Contexto 자체 설문에서는 90%가 친구나 SNS로 알게 됐다고 답했다. [확인] https://www.hey.gg/blog/contexto

[해석] 카카오톡에 붙여 넣기 좋은 3~4줄 글자가 기본이고 이미지는 보조다. 우리는 이름이 알려지지 않았으므로 링크를 맨 끝에 한 줄 넣는다.

```
딴짓오락실 1/24 오늘의 문제
초성 3번 만에 · 속담 5번 만에
https://.../quiz
```

## 7. 이용자가 싫어하는 것

| 불만 | 근거 | 우리에게 뜻하는 것 |
| --- | --- | --- |
| 광고가 게임을 끊음 | Trustpilot CrazyGames 2.5점(927건), Poki 2.6점(361건). 2026년 글에도 광고 과다·튕김 불만 [확인] https://www.trustpilot.com/review/www.crazygames.com , https://ca.trustpilot.com/review/poki.com | 시작 전·진행 중·재시작 사이 광고 없음 |
| 무료였던 것을 막음 | 2025-08 NYT Mini 유료화에 비난과 구독 취소 글 [확인] https://kotaku.com/mini-crossword-paywall-free-new-york-times-games-angry-fans-wordle-2000620987 , https://www.dailydot.com/news/nyt-mini-crossword-paywall-reactions/ | 연 기능을 나중에 잠그지 않음 |
| "무료" 표시와 실제가 다름 | GeoGuessr Steam판 긍정 평가 15%(2025-05) [확인] https://80.lv/articles/geoguessr-s-predatory-monetization-earns-its-steam-version-overwhelmingly-negative-reviews | 제한은 시작 전에 밝힘 |
| 기록 부담 | 위 WSJ 사례 | 회복 가능, 죄책감 문구 없음 |
| 시간 압박 | Krillion의 25초 제한에서 얼어붙거나 포기하는 사람이 있음 [확인] 위 Euronews | 시간 제한은 선택으로 |
| 느린 시작 | 미국·영국 웹게임 이용자 2,000명 중 46%가 모바일 게임을 느린 로딩 때문에 그만둔 적 있음 [확인, Poki 의뢰, 2026-05] https://poki.com/blog/state-of-web-gaming-report-2026 | 첫 조작까지의 시간을 품질 기준에 포함 |

Trustpilot은 불만 있는 사람이 더 쓰는 경향이 있어 전체 만족도가 아니다. 가입벽·가입 팝업만 따로 다룬 자료는 찾지 못했다.

## 8. 리텐션 수치

| 대상 | 수치 | 성격 |
| --- | --- | --- |
| LinkedIn Games | 다음 날 86%(2026-03), 일주일 뒤 80%(2025-03) | 자체 발표. "오늘 한 사람" 기준으로 보여 단골이 섞였을 수 있음 |
| CrazyGames 권장치 | 좋은 게임의 1일 유지율 10~15%, 평균 10분 이상 플레이 | 개발자 문서. **처음 한 사람** 기준 https://docs.crazygames.com/resources/basic-launch-metrics/ |

둘을 나란히 비교하면 안 된다. 신규 이용자 목표에는 아래쪽이 가깝지만 일일 퍼즐용 수치는 아니다.

[해석] 우리 방문 측정은 쿠키·식별값이 없는 일 단위 집계라(D5) 유지율을 계산할 수 없다. 기기 안에서 "처음/재방문"만 판단해 개수만 보내는 방식을 검토하되 개인정보 문구를 먼저 확인한다.

## 9. 직장·쉬는 시간

- 위 Poki 조사에서 웹게임을 하는 때는 집에서 쉴 때 80%, **짧은 휴식 34%**, 통근 22%, **학교·직장 15%**였다. [확인]
- [해석] 직장은 좋은 콘셉트지만 유일한 사용 장소로 잡기에는 좁다. 통근·집·휴대폰에서도 자연스러워야 한다.
- 10분 이하 휴식을 다룬 메타분석에서 활력과 피로는 조금 나아졌지만 전체 업무 성과 향상은 유의하지 않았다. [확인] https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0272460 — 게임 연구가 아니므로 "생산성이 오른다"는 홍보에 쓰지 않는다.
- Can't You See I'm Busy는 워드프로세서·발표 자료·막대그래프처럼 보이는 게임 3개와, 스페이스바로 멈추고 숨기는 기능을 제공했다. [확인] https://www.cbsnews.com/news/play-games-without-the-boss-finding-out

## 10. 1인·소규모 성공 사례와 조건

| 사례 | 된 까닭으로 보이는 것 | 한계 |
| --- | --- | --- |
| Krillion(2026) | 드문 답이 이기는 규칙, 같은 문제, 대화방 비교, TikTok | 반년도 안 됨. 수익 구조와 유지율 모름 |
| Wordle | 쉬운 규칙, 같은 문제, 답 숨긴 공유, 월 운영비 약 100달러 https://time.com/6143715/wordle-sale-josh-wardle-interview | 재현하기 어려운 유행 |
| neal.fun | 2017년부터 작품을 쌓음. 졸업 무렵 광고로 생계 https://en.wikipedia.org/wiki/Neal_Agarwal | 수년이 걸림. 금액 비공개 |
| Contexto | 비어 있던 **포르투갈어 시장**, 어려운 Semantle을 단순화, 방송인 확산 https://www.hey.gg/blog/contexto | 출시 직후 정점 뒤 하락. 영어판 정점은 더 작음 |
| Bandle | 새로운 단서 방식, 방송인·Reddit https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/ | 음원 비용이 큼 |
| Semantle | 독특한 규칙, 친구가 게시판에 공유 https://www.hey.gg/blog/semantle | 하락 뒤 매각 |
| Twofer Goofer | 꾸준한 콘텐츠, 제휴 배포, 이메일 알림 https://starterstory.com/stories/twofer-goofer | 출시 뒤 하루 100~200명에 정체. 2023년 월 약 600달러는 **제휴처 광고 분배**이며 자사 사이트 수익이 아님 |

모두 [확인]. 살아남은 사례만 본 결과라 성공 확률은 알 수 없다.

**가장 옮길 만한 것은 Contexto와 Krillion의 조합이다.** 자기 언어의 빈자리를 찾고, 규칙을 한 번 비틀어 대화를 만든다.

## 11. 저작권·상표

법률 자문이 아니다.

- 미국 저작권청: 게임 아이디어, 이름, 플레이 방법은 저작권 보호 대상이 아니다. 창작성 있는 글과 그림은 보호될 수 있다. [확인] https://www.copyright.gov/register/tx-games.html (이름은 상표로 보호될 수 있다)
- 미국 Tetris 대 Xio: 규칙은 쓸 수 있어도 블록 모양·색, 움직임, 판 크기 같은 시각 표현을 거의 그대로 옮기면 침해가 될 수 있다. [확인] https://www.loeb.com/en/insights/publications/2012/06/tetris-holding-llc-v-xio-interactive-inc
- **한국 대법원 2017다212095(팜히어로사가 대 포레스트 매니아):** 개별 요소와 별개로 요소의 **선택·배열·조합**이 창작적 개성을 가지면 게임이 보호될 수 있다고 봤다. [확인, 법률신문] https://www.lawtimes.co.kr/news/articleView.html?idxno=154112
- NYT는 2024년 GitHub의 Wordle 클론 코드 삭제를 요구하며 이름, 색 칸, 배치를 문제 삼았다. 권리를 침해하지 않는 비슷한 단어 게임은 괜찮다고 했다. 한 법학 교수는 격자에 대한 저작권 주장이 약하다고 봤다. [확인] https://fortune.com/2024/03/13/new-york-times-wordle-clones-copyright-knock-offs/
- NYT는 거리 사진 게임 Worldle(Kory McDonald)의 상표 출원에도 이의를 냈다. [확인] https://www.goodmans.ca/insights/post/goodmans-ip-blog/worldle--faces-a-wordle-hurdle — 국가 윤곽 게임 Worldle(Teuteuf)과 다른 서비스다. 최종 결과는 [미확인].
- 나라마다 결과가 달랐다. 독일 법원은 2024년 NYT 청구를 기각했고 영국에서는 NYT가 제3자의 WORDLE 등록을 무효로 만들었다. [확인] https://www.euronews.com/2024/07/21/new-york-times-unable-to-push-germanys-wordle-out-of-puzzle-market , https://www.jdsupra.com/legalnews/oh-my-word-le-new-york-times-succeeds-3902527/

우리 기준 [해석]:

- 이름에 `-들`, `-dle`, `워들`을 붙이지 않고 "한국판 Wordle·Krillion"을 내세우지 않는다.
- 5×6 격자와 녹색·노란색·회색 조합을 쓰지 않는다.
- 공개된 클론 코드를 가져오지 않는다. 문제와 설명은 직접 쓴다.
- "규칙은 자유"라며 단계·보상·배치를 통째로 옮기지 않는다. 새 게임마다 참고한 것과 다르게 만든 점을 결정 기록에 남긴다.
- 특정 회사 업무 프로그램을 닮은 화면은 만들지 않는다(기존 결정).

## 12. 광고 배치

Google 도움말 [확인] https://support.google.com/adsense/answer/2768340?hl=en , https://support.google.com/adsense/answer/1346295?hl=en

- 게임과 광고를 **최소 150픽셀** 띄우거나 게임 화면에서 광고를 빼라고 권한다.
- 게임 전에 정해진 시간 동안 광고를 보게 하면 안 된다.
- 플레이 버튼·메뉴 근처 광고는 의도하지 않았어도 위반이 될 수 있다.

[해석] 결과 화면은 **결과 → 공유 → 다음 게임 → 충분한 간격 → 광고** 순서가 안전하다. D8과 맞는다. 현재 화면의 간격은 재지 않았다.

## 13. 적용할 설계 원칙

1. **대표 게임 하나를 먼저 정한다.** 게임 수를 늘리기 전에 "여기서만 되는 매일 문제"를 만든다.
2. **하루 한 판이면 출석.** 첫 판에 도장을 주고 세 판은 추가 꾸밈으로 바꾼다. 성공 여부는 묻지 않는다.
3. **끊겨도 회복.** "이번 주 며칠"과 "모두 며칠"을 크게 보인다. 연속 일수를 남기면 주말을 빼거나 주 1회 자동으로 봐준다.
4. **오늘의 문제가 홈의 첫 번째.** 모두 같은 문제, 약 3분. 못 맞혀도 답과 짧은 설명으로 끝낸다.
5. **점수보다 이야깃거리를 공유.** 답 숨긴 3~4줄과 링크 하나. 재촉하지 않는다.
6. **받은 사람은 바로 같은 문제로.** 홈, 소개 화면, 가입, 팝업을 거치지 않는다.
7. **모임 게임은 재방문이 아니라 새 이용자 통로로.** 끝날 때 오늘의 문제를 한 번 소개한다.
8. **검색 외 통로를 만든다.** 규칙 설명 글만 믿지 말고 직접 방문과 대화방 링크를 핵심 지표로 본다.
9. **빠른 시작을 수용 기준으로.** 목표 시간은 실제 기기에서 재서 정한다.
10. **기록은 이 기기에만 있다고 알린다.** 지워질 수 있으므로 기록 상실에 큰 벌을 두지 않는다.
11. **의견 보내기를 처음부터 둔다.** CineNerdle 제작자는 이를 늦게 만든 것을 실수로 꼽았다. [확인] https://hey.gg/blog/cinenerdle

### 먼저 확인할 가설

| 가설 | 볼 숫자 | 바꿀 결정 |
| --- | --- | --- |
| 대표 문제가 새롭고 재미있다 | 5~10명에게 해 보게 한 뒤, 시키지 않아도 답을 비교하는지 | 대표 게임 규칙 |
| 세 판 조건은 너무 높다 | 1·2·3판 완료 비율 | 한 판 도장 |
| 공유 링크가 새 이용자를 데려온다 | 공유 링크 방문 중 한 판 완료 비율 | 공유 문구·첫 화면 |
| 오늘의 문제가 재방문을 만든다 | 재방문 표시가 있는 시작 비율 | 홈 첫 자리 |

목표 숫자는 근거가 부족해 정하지 않았다. 오픈 뒤 2주 값을 기준선으로 삼는다.

## 14. 적용하면 안 될 것

- 세 판을 다 해야 출석 인정, 하루 빠지면 0일.
- "기록이 사라져요" 같은 죄책감·손실 문구.
- 게임 시작 전·재시작 때 광고, 보상형 광고.
- 이름·규칙·화면이 모두 비슷한 Wordle이나 Krillion 복제품.
- 게임 수로 Poki와 경쟁하기. Poki는 전담 직원이 65명이다.
- LinkedIn의 80%대 재방문율을 목표로 삼기.
- 회사·전체 순위. 로그인 없이 조작과 사생활 문제를 막기 어렵다.
- 소리가 있어야 되는 게임. 무음 원칙과 맞지 않고 음원 비용이 든다.
- 공개 그림방·채팅을 서둘러 만들기. skribbl.io에는 강퇴·차단·신고 기능이 있고, 비슷한 Broken Picture Telephone은 서버 부하와 악성 이용자 문제로 멈춘 적이 있다. [확인] https://en.wikipedia.org/wiki/Broken_Picture_Telephone
- 보스 키를 재방문 장치로 믿기.

## 15. 증거가 약한 부분

- **한국에서도 통하는지 모른다.** 거의 모두 해외 자료다. 카카오톡 공유 습관도 여기서는 확인하지 않았다.
- **2026년 추세는 대부분 석 달짜리 추정치다.** 계절 영향과 측정 방식 변경을 가려내지 못했다.
- **Krillion의 600만 명은 제작자 주장이다.** Fast Company 원문은 찾지 못했고 다른 매체의 인용으로 확인했다.
- **공유의 인과 효과.** 제작자 증언, 자체 설문, 보도뿐이다.
- **비로그인 일일 게임의 신규 유지율과 광고 수익.** 공개 수치를 찾지 못했다. 기획서의 수익 시나리오를 뒷받침하지 못한다.
- **AI 시대 생존 요인.** 사례 비교일 뿐이며 실패한 사이트와 체계적으로 비교하지 못했다.
- **주간 도장·주말 제외 효과.** 연구에서 끌어낸 추론이다.
- **사무실 위장형의 규모와 유지율.** 찾지 못했다.
- **직접 보지 못한 화면.** neal.fun은 봇 확인에서 멈춰 우회하지 않았다. Gartic Phone과 NYT 게임도 열지 못했다. Connections·Queens·Zip·Tango의 공식 한 판 길이는 찾지 못했다.
