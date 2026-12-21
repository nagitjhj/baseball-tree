# 야구 트리 만들기

구단을 고르고 트리의 자리를 눌러 선수(이름 + 등번호가 적힌 티셔츠)를 거는 페이지입니다. 서버와 DB가 없고, 상태는 브라우저 localStorage에 저장됩니다.

## 실행

```
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 폴더 생성 (정적 파일)
```

## 이미지 교체

- `public/tree.png` : 트리 이미지(투명 배경 PNG, 가로세로 비율 4:5). 바꾸면 `src/App.jsx`의 `SLOTS` 좌표(%)와 `src/App.css`의 `.tree`의 `aspect-ratio`를 맞추세요.
- `public/shirts/<팀id>.png` : 팀별 티셔츠 이미지 10장(`doosan, lg, ssg, kiwoom, hanwha, kia, samsung, lotte, nc, kt`). 같은 이름으로 덮어쓰면 됩니다. 크기가 같은 투명 PNG가 좋습니다.
- 이름과 등번호 위치는 `src/App.css`의 `.shirt-name { top: 38% }`, `.shirt-num { top: 72% }`로 조정합니다. 티셔츠 크기는 `:root`의 `--sw`(트리 너비 대비 비율)입니다.

## 선수 명단 넣기

`src/data.js`의 `PLAYERS`에 구단별로 투수/야수를 채워 넣으세요. 지금 들어 있는 건 예시입니다.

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
