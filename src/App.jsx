import { useEffect, useState } from 'react'
import { TEAMS } from './data'
import Tree from './Tree'
import Lineup from './Lineup'
import Quiz from './Quiz'
import Tier from './Tier'
import Fortune from './Fortune'
import Worldcup from './Worldcup'
import Attend from './Attend'
import { About, Privacy, INFO_PAGES } from './Info'
import './App.css'

const TEAM_KEY = 'baseball-team-v1'
const BASE = import.meta.env.BASE_URL
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))

// 메뉴가 늘어나면 여기에 항목을 추가하고, 아래 화면 분기(App 안)에 컴포넌트를 연결하면 됩니다.
const PAGES = [
  {
    id: 'fortune',
    name: '오늘의 야구 운세',
    desc: '응원팀을 고르면 오늘의 행운 선수와 운세를 알려 드려요.',
    sub: '구단을 고르고 오늘의 운세를 뽑아 보세요. 하루가 지나면 새 운세가 나와요.',
    thumb: 'fortune-thumb.png',
    needsTeam: true,
  },
  {
    id: 'quiz',
    name: '응원팀 성향 테스트',
    desc: '질문 10개로 나와 어울리는 KBO 구단을 찾아 보세요.',
    sub: '마음 가는 대로 골라 보세요. 재미로 보는 테스트예요.',
    thumb: 'quiz-thumb.png',
    needsTeam: false,
  },
  {
    id: 'worldcup',
    name: '선수 월드컵',
    desc: '선수 16명 중 내 최애를 1대1로 골라 우승자를 가려요.',
    sub: '구단을 고르고 시작하세요. 마음에 드는 선수를 눌러 최애를 가려 보세요.',
    thumb: 'worldcup-thumb.png',
    needsTeam: true,
  },
  {
    id: 'lineup',
    name: '나만의 베스트 라인업',
    desc: '그라운드에 우리 팀 선발 라인업을 직접 세워 보세요.',
    sub: '구단을 고르고, 그라운드의 포지션을 눌러 선수를 세워보세요.',
    thumb: 'ground.png',
    needsTeam: true,
  },
  {
    id: 'tier',
    name: '선수 티어표',
    desc: '좋아하는 선수들을 S~D 티어로 나눠 내 티어표를 만들어요.',
    sub: '구단을 고르고, 선수를 눌러 티어를 정해 보세요. 여러 구단을 섞어도 돼요.',
    thumb: 'tier-thumb.png',
    needsTeam: true,
  },
  {
    id: 'tree',
    name: '야구 트리 만들기',
    desc: '좋아하는 선수 유니폼으로 나만의 크리스마스 트리를 꾸며요.',
    sub: '구단을 고르고, 트리의 자리를 눌러 선수를 걸어보세요.',
    thumb: 'tree.png',
    needsTeam: true,
  },
  {
    id: 'attend',
    name: '직관 승률 카드',
    desc: '직관 간 경기의 승패를 기록하고 내 직관 승률 카드를 만들어요.',
    sub: '응원팀을 고르고 직관 간 경기를 기록해 보세요. 기록은 이 기기에만 저장돼요.',
    thumb: 'attend-thumb.png',
    needsTeam: true,
  },
]
const pageById = Object.fromEntries(PAGES.map((p) => [p.id, p]))

function loadTeam() {
  try {
    const saved = localStorage.getItem(TEAM_KEY)
    if (saved && teamById[saved]) return saved
    // 예전 버전(트리만 있던 때)에 저장된 구단이 있으면 이어서 씁니다.
    const old = JSON.parse(localStorage.getItem('baseball-tree-v2') || 'null')
    if (old && teamById[old.teamId]) return old.teamId
  } catch {
    /* 기본값 사용 */
  }
  return TEAMS[0].id
}

// 주소 끝이 #tree / #lineup 이면 해당 화면, 그 외는 메인
const viewFromHash = () => {
  const id = window.location.hash.replace('#', '')
  return pageById[id] || INFO_PAGES[id] ? id : 'home'
}

export default function App() {
  const [teamId, setTeamId] = useState(loadTeam)
  const [view, setView] = useState(viewFromHash)

  useEffect(() => {
    try {
      localStorage.setItem(TEAM_KEY, teamId)
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [teamId])

  useEffect(() => {
    const sync = () => setView(viewFromHash())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  const go = (id) => {
    const url = window.location.pathname + window.location.search + (id === 'home' ? '' : `#${id}`)
    window.history.pushState(null, '', url)
    setView(id)
    window.scrollTo(0, 0)
  }

  if (view === 'home') {
    return (
      <div className="app">
        <h1 className="title home-title">야구 팬 놀이터</h1>
        <p className="sub">KBO 10개 구단 선수들로 나만의 이미지를 만들어 보세요.</p>

        <div className="home-cards">
          {PAGES.map((p) => (
            <button key={p.id} className="home-card" onClick={() => go(p.id)}>
              <span className={`home-thumb ${p.id}`}>
                <img src={`${BASE}${p.thumb}`} alt="" draggable="false" />
              </span>
              <span className="home-name">{p.name}</span>
              <span className="home-desc">{p.desc}</span>
            </button>
          ))}
        </div>

        <p className="note">
          본 사이트는 KBO 및 각 구단과 무관한 팬 제작 페이지입니다. 구단 로고와 선수 사진은 사용하지 않습니다.
        </p>
        <p className="footer-links">
          <button onClick={() => go('about')}>사이트 소개</button>
          <button onClick={() => go('privacy')}>개인정보처리방침</button>
          <a href="mailto:jhhh.dev@gmail.com">문의</a>
        </p>
      </div>
    )
  }

  const page = pageById[view] || INFO_PAGES[view]

  return (
    <div className="app">
      <button className="back" onClick={() => go('home')}>
        ← 처음으로
      </button>

      <h1 className="title">{page.name}</h1>
      {page.sub && <p className="sub">{page.sub}</p>}

      {page.needsTeam && (
        <div className="teams" role="group" aria-label="구단 선택">
          {TEAMS.map((t) => (
            <button
              key={t.id}
              className={`team-btn${t.id === teamId ? ' on' : ''}`}
              style={{ '--tc': t.color }}
              onClick={() => setTeamId(t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}

      {view === 'tree' && <Tree teamId={teamId} />}
      {view === 'lineup' && <Lineup teamId={teamId} />}
      {view === 'tier' && <Tier teamId={teamId} />}
      {view === 'attend' && <Attend teamId={teamId} />}
      {view === 'worldcup' && <Worldcup teamId={teamId} />}
      {view === 'fortune' && <Fortune teamId={teamId} />}
      {view === 'quiz' && <Quiz />}
      {view === 'about' && <About />}
      {view === 'privacy' && <Privacy />}

      <p className="note">
        본 사이트는 KBO 및 각 구단과 무관한 팬 제작 페이지입니다. 구단 로고와 선수 사진은 사용하지 않습니다.
      </p>
      <p className="footer-links">
        <button onClick={() => go('about')}>사이트 소개</button>
        <button onClick={() => go('privacy')}>개인정보처리방침</button>
        <a href="mailto:jhhh.dev@gmail.com">문의</a>
      </p>
    </div>
  )
}
