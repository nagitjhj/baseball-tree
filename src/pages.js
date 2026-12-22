// 메뉴 목록과 검색/공유용 정보. App.jsx(화면)와 vite.config.js(빌드 때 메뉴별 페이지, sitemap 생성)가 같이 씁니다.
// 주소는 https://dugoutdoodle.com/<id>/ 입니다.
// title / description: 검색 결과와 공유 미리보기 카드에 나오는 제목과 설명

export const SITE_URL = 'https://dugoutdoodle.com'

export const HOME = {
  title: '야구 팬 놀이터 - KBO 야구 운세 · 성향 테스트 · 선수 월드컵',
  description:
    'KBO 야구팬을 위한 놀이터. 오늘의 야구 운세, 응원팀 성향 테스트, 선수 월드컵, 베스트 라인업, 선수 티어표, 야구 트리, 직관 승률 카드를 만들어 보세요.',
}

// 메뉴가 늘어나면 여기에 항목을 추가하고, App.jsx의 화면 분기에 컴포넌트를 연결하면 됩니다. (빌드하면 주소와 sitemap이 자동으로 생깁니다)
export const PAGES = [
  {
    id: 'fortune',
    title: '오늘의 야구 운세 - 응원팀별 행운 선수 | 야구 팬 놀이터',
    description: 'KBO 응원팀을 고르면 오늘의 야구 운세와 행운 선수를 알려 드려요. 홈런운, 안타운, 도루운, 세이브운까지 확인해 보세요.',
    name: '오늘의 야구 운세',
    desc: '응원팀을 고르면 오늘의 행운 선수와 운세를 알려 드려요.',
    sub: '구단을 고르고 오늘의 운세를 뽑아 보세요. 하루가 지나면 새 운세가 나와요.',
    thumb: 'fortune-thumb.png',
    needsTeam: true,
  },
  {
    id: 'quiz',
    title: '응원팀 성향 테스트 - 나와 어울리는 KBO 구단은? | 야구 팬 놀이터',
    description: '질문 10개로 알아보는 나와 어울리는 KBO 구단. 야구팬이라면 공감할 상황으로 재미있게 테스트해 보세요.',
    name: '응원팀 성향 테스트',
    desc: '질문 10개로 나와 어울리는 KBO 구단을 찾아 보세요.',
    sub: '마음 가는 대로 골라 보세요. 재미로 보는 테스트예요.',
    thumb: 'quiz-thumb.png',
    needsTeam: false,
  },
  {
    id: 'worldcup',
    title: '선수 월드컵 - KBO 최애 선수 이상형 월드컵 | 야구 팬 놀이터',
    description: '32강 또는 16강 토너먼트로 KBO 최애 선수를 가려 보세요. 우리 팀 선수만, 또는 KBO 전체에서 고를 수 있어요.',
    name: '선수 월드컵',
    desc: '선수 32명 중 내 최애를 1대1로 골라 우승자를 가려요.',
    sub: '구단을 고르고 시작하세요. 마음에 드는 선수를 눌러 최애를 가려 보세요.',
    thumb: 'worldcup-thumb.png',
    needsTeam: true,
  },
  {
    id: 'lineup',
    title: '나만의 베스트 라인업 만들기 - KBO 라인업 짜기 | 야구 팬 놀이터',
    description: '그라운드에 우리 팀 선수들로 베스트 라인업을 직접 짜고 이미지로 저장하거나 공유해 보세요.',
    name: '나만의 베스트 라인업',
    desc: '그라운드에 우리 팀 선발 라인업을 직접 세워 보세요.',
    sub: '구단을 고르고, 그라운드의 포지션을 눌러 선수를 세워보세요.',
    thumb: 'ground.png',
    needsTeam: true,
  },
  {
    id: 'tier',
    title: '선수 티어표 만들기 - KBO 선수 티어 메이커 | 야구 팬 놀이터',
    description: 'KBO 선수들을 S~D 티어로 나눠 나만의 선수 티어표를 만들고 이미지로 저장해 보세요.',
    name: '선수 티어표',
    desc: '좋아하는 선수들을 S~D 티어로 나눠 내 티어표를 만들어요.',
    sub: '구단을 고르고, 선수를 눌러 티어를 정해 보세요. 여러 구단을 섞어도 돼요.',
    thumb: 'tier-thumb.png',
    needsTeam: true,
  },
  {
    id: 'tree',
    title: '야구 트리 만들기 - KBO 선수 유니폼 크리스마스 트리 | 야구 팬 놀이터',
    description: '좋아하는 KBO 선수의 이름과 등번호가 적힌 유니폼으로 나만의 크리스마스 트리를 꾸며 보세요.',
    name: '야구 트리 만들기',
    desc: '좋아하는 선수 유니폼으로 나만의 크리스마스 트리를 꾸며요.',
    sub: '구단을 고르고, 트리의 자리를 눌러 선수를 걸어보세요.',
    thumb: 'tree.png',
    needsTeam: true,
  },
  {
    id: 'attend',
    title: '직관 승률 카드 - 내 직관 승률 계산기 | 야구 팬 놀이터',
    description: '직관 간 경기의 승패를 기록하면 내 직관 승률, 최근 10경기, 잘 맞는 상대를 카드로 만들어 드려요.',
    name: '직관 승률 카드',
    desc: '직관 간 경기의 승패를 기록하고 내 직관 승률 카드를 만들어요.',
    sub: '응원팀을 고르고 직관 간 경기를 기록해 보세요. 기록은 이 기기에만 저장돼요.',
    thumb: 'attend-thumb.png',
    needsTeam: true,
  },
]

// 소개 / 개인정보처리방침 (화면은 Info.jsx)
export const INFO_SEO = {
  about: { title: '사이트 소개 | 야구 팬 놀이터', description: '야구 팬 놀이터는 KBO 야구팬이 재미로 즐기는 이미지 만들기 사이트입니다.' },
  privacy: { title: '개인정보처리방침 | 야구 팬 놀이터', description: '야구 팬 놀이터의 개인정보처리방침입니다.' },
}

// 페이지 id → 검색/공유 정보 (메인은 'home')
export function seoOf(id) {
  if (id === 'home') return { ...HOME, path: '/' }
  const p = PAGES.find((x) => x.id === id) || INFO_SEO[id]
  return p ? { title: p.title, description: p.description, path: `/${id}/` } : null
}
