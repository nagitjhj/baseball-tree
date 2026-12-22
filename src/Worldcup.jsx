import { useRef, useState } from 'react'
import { TEAMS, PLAYERS } from './data'
import { useCardImage } from './Modal'
import Celebration from './Celebration'

const BASE = import.meta.env.BASE_URL
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))

const figureSrc = (p) => `${BASE}players/${p.teamId}-${p.pos === '투수' ? 'pitcher' : 'batter'}.png`
const roundName = (n) => (n === 2 ? '결승' : `${n}강`)

function allPlayers(teamId) {
  const ids = teamId ? [teamId] : TEAMS.map((t) => t.id)
  return ids.flatMap((id) =>
    ['투수', '야수'].flatMap((pos) => (PLAYERS[id]?.[pos] ?? []).map((p) => ({ teamId: id, name: p.name, pos }))),
  )
}

function pick(list, n) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, n)
}

// 우승자 머리에 씌우는 왕관
const Crown = () => (
  <svg className="wc-crown" viewBox="0 0 120 80" aria-hidden="true">
    <defs>
      <linearGradient id="wc-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff2a8" />
        <stop offset="0.45" stopColor="#ffd24a" />
        <stop offset="1" stopColor="#e09a12" />
      </linearGradient>
    </defs>
    <path
      d="M10 70 L6 22 L34 44 L60 8 L86 44 L114 22 L110 70 Z"
      fill="url(#wc-gold)"
      stroke="#1d1d2b"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <rect x="10" y="60" width="100" height="14" rx="4" fill="#f2b21f" stroke="#1d1d2b" strokeWidth="5" />
    <circle cx="6" cy="20" r="6" fill="#ffd24a" stroke="#1d1d2b" strokeWidth="4" />
    <circle cx="60" cy="7" r="7" fill="#ffd24a" stroke="#1d1d2b" strokeWidth="4" />
    <circle cx="114" cy="20" r="6" fill="#ffd24a" stroke="#1d1d2b" strokeWidth="4" />
    <circle cx="60" cy="48" r="7" fill="#ff4d6d" stroke="#1d1d2b" strokeWidth="3" />
    <circle cx="34" cy="56" r="4.5" fill="#4ad1ff" stroke="#1d1d2b" strokeWidth="3" />
    <circle cx="86" cy="56" r="4.5" fill="#4ad1ff" stroke="#1d1d2b" strokeWidth="3" />
  </svg>
)

// 저장 이미지에도 들어가는 고정 꽃가루 조각 (위치는 카드 기준 %)
const CARD_CONFETTI = [
  [6, 14, '#ffd24a', 20], [14, 30, '#ff8ad8', -30], [9, 52, '#4ad1ff', 60], [4, 74, '#7cff6b', 10],
  [91, 12, '#4ad1ff', -20], [86, 28, '#ffd24a', 40], [93, 48, '#ff5a5f', -50], [88, 70, '#fff', 25],
  [22, 8, '#7cff6b', 70], [78, 7, '#ff8ad8', -10], [4, 92, '#ffd24a', -40], [95, 88, '#4ad1ff', 30],
]

function Figure({ p }) {
  return <img src={figureSrc(p)} alt="" draggable="false" />
}

export default function Worldcup({ teamId }) {
  const [scope, setScope] = useState('team') // 'team' | 'all'
  const [size, setSize] = useState(32)
  const [game, setGame] = useState(null) // null = 시작 화면
  const cardRef = useRef(null)
  const team = teamById[teamId]

  const start = () => {
    const list = allPlayers(scope === 'team' ? teamId : null)
    // 선수가 모자라면 대진을 줄입니다 (32 → 16 → 8 ...)
    let n = size
    while (n > 2 && list.length < n) n /= 2
    const pool = pick(list, n)
    setGame({ round: pool, i: 0, next: [], semis: [], runnerUp: null, champion: null, size: n, label: scope === 'team' ? team.name : 'KBO 전체' })
  }

  const choose = (winnerIdx) => {
    setGame((g) => {
      const a = g.round[g.i * 2]
      const b = g.round[g.i * 2 + 1]
      const winner = winnerIdx === 0 ? a : b
      const loser = winnerIdx === 0 ? b : a
      const semis = g.round.length === 4 ? [...g.semis, loser] : g.semis
      const runnerUp = g.round.length === 2 ? loser : g.runnerUp
      const next = [...g.next, winner]
      if (g.i + 1 < g.round.length / 2) return { ...g, i: g.i + 1, next, semis, runnerUp }
      if (next.length === 1) return { ...g, next: [], semis, runnerUp, champion: next[0] }
      return { ...g, round: next, i: 0, next: [], semis, runnerUp }
    })
  }

  const { busy, save, imageDialog } = useCardImage(cardRef, 'baseball-worldcup.png', '나의 최애 선수 월드컵')

  // ── 시작 화면 ──
  if (!game) {
    return (
      <div className="wc-start">
        <p className="quiz-lead">
          선수 <strong>{size}명</strong> 중에서
          <br />
          내 최애를 1대1로 가려요
        </p>

        <div className="wc-opt-title">범위</div>
        <div className="wc-opts">
          <button className={scope === 'team' ? 'on' : ''} onClick={() => setScope('team')}>
            {team.name}
          </button>
          <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>
            KBO 전체
          </button>
        </div>

        <div className="wc-opt-title">대진</div>
        <div className="wc-opts">
          <button className={size === 32 ? 'on' : ''} onClick={() => setSize(32)}>
            32강
          </button>
          <button className={size === 16 ? 'on' : ''} onClick={() => setSize(16)}>
            16강 (빠르게)
          </button>
        </div>

        <button className="primary quiz-start" onClick={start}>
          월드컵 시작하기
        </button>
        <p className="quiz-fine">선수는 매번 무작위로 뽑혀요. 위에서 구단을 바꾸면 그 구단 선수로 열려요.</p>
      </div>
    )
  }

  // ── 결과 화면 ──
  if (game.champion) {
    const c = game.champion
    const ct = teamById[c.teamId]
    return (
      <>
        <Celebration />
        <div className="card wc-result" ref={cardRef} style={{ '--tc': ct.color }}>
          <div className="wc-card-confetti" aria-hidden="true">
            {CARD_CONFETTI.map(([x, y, color, r], i) => (
              <i key={i} style={{ left: `${x}%`, top: `${y}%`, background: color, transform: `rotate(${r}deg)` }} />
            ))}
          </div>
          <div className="card-title">MY FAVORITE PLAYER</div>
          <div className="wc-result-body">
            <div className="wc-ribbon">
              <span>★ CHAMPION ★</span>
            </div>
            <div className="fortune-cap">{game.label} 선수 월드컵 · {game.size}강 우승</div>
            <div className="wc-stage">
              <div className="wc-rays" aria-hidden="true" />
              <span className="wc-sparkle s1" aria-hidden="true">✦</span>
              <span className="wc-sparkle s2" aria-hidden="true">✦</span>
              <span className="wc-sparkle s3" aria-hidden="true">✦</span>
              <span className="wc-sparkle s4" aria-hidden="true">✦</span>
              <div className="fortune-figure wc-figure">
                <Crown />
                <Figure p={c} />
              </div>
              <div className="fortune-name wc-name-plate">
                <span className="wc-trophy" aria-hidden="true">🏆</span> {c.name}
              </div>
            </div>
            <div className="wc-result-team">{ct.name}</div>
            <ul className="wc-result-rank">
              <li>
                <span>준우승</span>
                <strong>{game.runnerUp.name}</strong>
              </li>
              {game.semis.length > 0 && (
                <li>
                  <span>4강</span>
                  <strong>{game.semis.map((p) => p.name).join(' · ')}</strong>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="actions">
          <button className="primary" onClick={save} disabled={busy}>
            {busy ? '만드는 중...' : '결과 이미지로 저장 / 공유'}
          </button>
          <button className="ghost" onClick={() => setGame(null)}>
            다시 하기
          </button>
        </div>

        {imageDialog}
      </>
    )
  }

  // ── 대결 화면 ──
  const a = game.round[game.i * 2]
  const b = game.round[game.i * 2 + 1]
  const matches = game.round.length / 2

  return (
    <div className="wc-play">
      <div className="wc-round">
        <strong>{roundName(game.round.length)}</strong>
        <span>
          {game.i + 1} / {matches}
        </span>
      </div>
      <div className="quiz-progress">
        <span style={{ width: `${(game.i / matches) * 100}%` }} />
      </div>

      <div className="wc-versus">
        {[a, b].map((p, idx) => (
          <button key={`${game.round.length}-${game.i}-${idx}`} className="wc-card" onClick={() => choose(idx)}>
            <span className="wc-fig">
              <Figure p={p} />
            </span>
            <span className="wc-name">{p.name}</span>
            <span className="wc-team" style={{ background: teamById[p.teamId].color }}>
              {teamById[p.teamId].name}
            </span>
          </button>
        ))}
        <span className="wc-vs">VS</span>
      </div>

      <button className="quiz-prev" onClick={() => setGame(null)}>
        처음으로 돌아가기
      </button>
    </div>
  )
}
