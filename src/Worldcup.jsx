import { useRef, useState } from 'react'
import { TEAMS, PLAYERS } from './data'
import { useCardImage } from './Modal'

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

function Figure({ p }) {
  return <img src={figureSrc(p)} alt="" draggable="false" />
}

export default function Worldcup({ teamId }) {
  const [scope, setScope] = useState('team') // 'team' | 'all'
  const [size, setSize] = useState(16)
  const [game, setGame] = useState(null) // null = 시작 화면
  const cardRef = useRef(null)
  const team = teamById[teamId]

  const start = () => {
    const pool = pick(allPlayers(scope === 'team' ? teamId : null), size)
    setGame({ round: pool, i: 0, next: [], semis: [], runnerUp: null, champion: null, size, label: scope === 'team' ? team.name : 'KBO 전체' })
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
          <button className={size === 16 ? 'on' : ''} onClick={() => setSize(16)}>
            16강
          </button>
          <button className={size === 8 ? 'on' : ''} onClick={() => setSize(8)}>
            8강 (빠르게)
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
        <div className="card wc-result" ref={cardRef} style={{ '--tc': ct.color }}>
          <div className="card-title">MY FAVORITE PLAYER</div>
          <div className="wc-result-body">
            <div className="fortune-cap">{game.label} 선수 월드컵 · {game.size}강 우승</div>
            <div className="fortune-figure">
              <Figure p={c} />
            </div>
            <div className="fortune-name">{c.name}</div>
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
