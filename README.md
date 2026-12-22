# 야구 트리 / 라인업 만들기

처음 화면(메인)에서 만들기 메뉴를 고르고, 구단을 고른 뒤 자리를 눌러 선수(이름 + 등번호가 적힌 티셔츠)를 놓는 페이지입니다. 메뉴는 일곱 개입니다. 메뉴를 늘리려면 `src/pages.js`의 `PAGES`에 항목을 추가하고 `src/App.jsx`에 화면 컴포넌트를 연결하세요.

- **트리**: 크리스마스 트리의 15개 자리에 선수를 겁니다. (`src/Tree.jsx`)
- **라인업**: 그라운드의 10개 포지션(선발/포/1/2/3/유/좌/중/우/지명)에 선수를 세웁니다. (`src/Lineup.jsx`)

- **응원팀 성향 테스트**: 질문 10개로 어울리는 구단을 알려 주고 결과를 이미지로 저장합니다. 질문·점수·결과 문구는 `src/quizData.js`에서 고칩니다. (`src/Quiz.jsx`)
- **선수 티어표**: 선수를 눌러 S~D 티어에 배치하고 이미지로 저장합니다. 구단을 바꿔 가며 담으면 여러 구단 선수를 섞을 수 있습니다. (`src/Tier.jsx`, 티어 이름/색은 파일 위쪽 `TIERS`)
- **오늘의 야구 운세**: 응원팀을 고르면 오늘(한국 시간) 날짜로 정해지는 운세와 행운 선수를 보여 줍니다. 같은 날, 같은 구단이면 첫 결과는 누가 봐도 같고, "다시 뽑기"를 누르면 다른 운세가 나옵니다. 문구는 `src/fortuneData.js`에서 고칩니다. 행운 선수 그림은 `public/players/<팀id>-pitcher.png`(투수)와 `<팀id>-batter.png`(야수) 20장이고, 같은 이름으로 덮어쓰면 바뀝니다(가로세로 4:5 투명 PNG 권장). (`src/Fortune.jsx`)
- **선수 월드컵**: 선수 32명(또는 16명)을 무작위로 뽑아 1대1 토너먼트로 최애를 가립니다. 범위는 선택한 구단 또는 KBO 전체입니다. 행운 운세와 같은 캐릭터 그림(`public/players`)을 씁니다. (`src/Worldcup.jsx`)
- **직관 승률 카드**: 직관 간 날짜, 상대, 승무패를 기록하면 승률(무승부 제외), 최근 10경기, 가장 잘 맞는 상대(2경기 이상)를 카드로 만들어 줍니다. 기록은 브라우저에만 저장됩니다. (`src/Attend.jsx`)

서버와 DB가 없고, 상태는 브라우저 localStorage에 저장됩니다.

## 실행

```
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 폴더 생성 (정적 파일)
```

## 이미지 교체

- `public/tree.png` : 트리 이미지(투명 배경 PNG, 가로세로 비율 4:5). 바꾸면 `src/Tree.jsx`의 `SLOTS` 좌표(%)와 `src/App.css`의 `.tree`의 `aspect-ratio`를 맞추세요.
- `public/ground.png` : 라인업 그라운드 이미지(900x1000, 투명 배경). 바꾸면 `src/Lineup.jsx`의 `SLOTS` 좌표(%)를 맞추세요. 홈플레이트는 아래 가운데, 2루는 중앙 위쪽입니다.
- `public/shirts/<팀id>.png` : 팀별 티셔츠 이미지 10장(`doosan, lg, ssg, kiwoom, hanwha, kia, samsung, lotte, nc, kt`). 같은 이름으로 덮어쓰면 됩니다. 크기가 같은 투명 PNG가 좋습니다.
- 이름과 등번호 위치는 `src/App.css`의 `.shirt-name { top: 38% }`, `.shirt-num { top: 72% }`로 조정합니다. 티셔츠 크기는 `:root`의 `--sw`(트리 너비 대비 비율)입니다.

## 선수 명단 넣기

`src/data.js`의 `PLAYERS`에 구단별로 투수/야수를 채워 넣으세요. 현재 2026-12-21 기준 1군 명단이 들어 있습니다.

```js
doosan: {
  투수: [{ number: 11, name: '홍길동' }],
  야수: [{ number: 7, name: '김철수' }],
},
```

명단이 비어 있어도 선수 선택 창의 "직접 추가"로 입력할 수 있습니다. 이름은 최대 6글자입니다.

## 배포

GitHub에 올린 뒤 Vercel이나 Cloudflare Pages에서 저장소를 연결하세요. Build command는 `npm run build`, Output directory는 `dist`입니다. (`vite.config.js`에 `base: './'`가 설정돼 있어 하위 경로에도 배포됩니다.)

## 저작권 메모

구단 로고, 워드마크, 선수 사진은 쓰지 않습니다. 이미지(트리, 티셔츠)는 직접 생성한 것이므로 사용 약관을 확인하세요. 광고를 붙이려면 소개/개인정보처리방침 페이지가 필요합니다.


## 소개 / 개인정보처리방침

`/about/`, `/privacy/` 주소로 열리며 모든 화면 하단에 링크가 있습니다. 문구와 문의 이메일은 `src/Info.jsx`에서 고칩니다. 광고나 통계 도구를 바꾸면 쿠키 항목의 업체 이름도 맞춰 주세요.


## 메뉴별 주소와 검색 등록(sitemap)

메뉴마다 주소가 따로 있습니다: `/fortune/`, `/quiz/`, `/worldcup/`, `/lineup/`, `/tier/`, `/tree/`, `/attend/` (예: https://dugoutdoodle.com/fortune/). 예전 `#fortune` 같은 주소로 들어와도 새 주소로 바뀝니다.

- 검색 결과와 공유 카드에 나오는 메뉴별 제목/설명은 `src/pages.js`의 `title`, `description`에서 고칩니다. 메인은 `HOME`입니다.
- `npm run build`를 하면 `vite.config.js`가 메뉴마다 `dist/<id>/index.html`을 만들고 `sitemap.xml`, `robots.txt`, `404.html`도 함께 씁니다.
- Google Search Console에는 `https://dugoutdoodle.com/sitemap.xml` 하나만 제출하면 됩니다.
