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
import { PAGES, SITE_URL, seoOf } from './pages'
import './App.css'

const TEAM_KEY = 'baseball-team-v1'
const BASE = import.meta.env.BASE_URL
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))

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

// 주소 /fortune/ /quiz/ ... 이면 해당 화면, 그 외는 메인.
// 예전 주소(#fortune 처럼 # 뒤에 붙은 것)로 들어와도 같은 화면을 엽니다.
const isPage = (id) => !!(pageById[id] || INFO_PAGES[id])
const viewFromLocation = () => {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '')
  if (isPage(path)) return path
  const hash = window.location.hash.replace('#', '')
  if (isPage(hash)) return hash
  return 'home'
}

const setMeta = (selector, attr, value) => {
  const el = document.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

export default function App() {
  const [teamId, setTeamId] = useState(loadTeam)
  const [view, setView] = useState(viewFromLocation)

  // 예전 # 주소로 들어왔으면 새 주소로 바꿔 둡니다.
  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (isPage(hash)) window.history.replaceState(null, '', `/${hash}/`)
  }, [])

  // 화면이 바뀌면 탭 제목과 대표 주소(공유 링크에 쓰임)도 맞춥니다.
  useEffect(() => {
    const seo = seoOf(view)
    if (!seo) return
    const url = SITE_URL + seo.path
    document.title = seo.title
    setMeta('meta[name="description"]', 'content', seo.description)
    setMeta('link[rel="canonical"]', 'href', url)
    setMeta('meta[property="og:title"]', 'content', seo.title)
    setMeta('meta[property="og:description"]', 'content', seo.description)
    setMeta('meta[property="og:url"]', 'content', url)
  }, [view])

  useEffect(() => {
    try {
      localStorage.setItem(TEAM_KEY, teamId)
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [teamId])

  useEffect(() => {
    const sync = () => setView(viewFromLocation())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  const go = (id) => {
    const url = id === 'home' ? '/' : `/${id}/`
    // 방문 통계(애널리틱스)가 주소 변경을 페이지 이동으로 기록할 때 새 제목이 잡히도록 먼저 바꿉니다.
    const seo = seoOf(id)
    if (seo) document.title = seo.title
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
