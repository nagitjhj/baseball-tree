import { useEffect, useRef, useState } from 'react'
import { TEAMS, PLAYERS } from './data'
import { makeFortune, todayKST } from './fortuneData'
import { useCardImage } from './Modal'

const STORAGE_KEY = 'baseball-fortune-v1'
const BASE = import.meta.env.BASE_URL
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))

// 운세 뽑는 중에 바뀌어 가며 보이는 문구와 걸리는 시간
const DRAW_STEPS = ['오늘의 기운을 모으는 중', '행운 선수를 찾는 중', '운세를 적는 중']
const DRAW_MS = 2400

// 오늘 운세를 연 구단 목록(teams)과 구단별 다시 뽑기 횟수(rolls)
function loadSaved(today) {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    // 날짜가 바뀌면 어제 뽑은 기록은 버립니다.
    if (raw && raw.date === today && Array.isArray(raw.teams)) {
      return { teams: raw.teams, rolls: raw.rolls && typeof raw.rolls === 'object' ? raw.rolls : {} }
    }
  } catch {
    /* 기본값 사용 */
  }
  return { teams: [], rolls: {} }
}

const Stars = ({ n }) => (
  <span className="fortune-stars" aria-label={`${n}점 / 5점`}>
    {'★'.repeat(n)}
    <span className="off">{'★'.repeat(5 - n)}</span>
  </span>
)

export default function Fortune({ teamId }) {
  const today = todayKST()
  const [opened, setOpened] = useState(() => loadSaved(today.key).teams)
  const [rolls, setRolls] = useState(() => loadSaved(today.key).rolls)
  const [drawing, setDrawing] = useState(false)
  const [step, setStep] = useState(0)
  const cardRef = useRef(null)
  const team = teamById[teamId]

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today.key, teams: opened, rolls }))
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [opened, rolls, today.key])

  // 뽑는 중 연출: 공이 흔들리고 문구가 바뀐 뒤 카드가 나옵니다.
  useEffect(() => {
    if (!drawing) return
    const stepTimer = setInterval(() => setStep((n) => Math.min(n + 1, DRAW_STEPS.length - 1)), DRAW_MS / DRAW_STEPS.length)
    const doneTimer = setTimeout(() => {
      setOpened((prev) => (prev.includes(teamId) ? prev : [...prev, teamId]))
      setDrawing(false)
    }, DRAW_MS)
    return () => {
      clearInterval(stepTimer)
      clearTimeout(doneTimer)
    }
  }, [drawing, teamId])

  // 뽑는 중에 구단을 바꾸면 연출을 멈춥니다.
  useEffect(() => {
    setDrawing(false)
  }, [teamId])

  const open = () => {
    setStep(0)
    setDrawing(true)
  }

  // 다시 뽑기: 횟수를 하나 올리면 다른 운세가 나옵니다. 뽑는 중 연출도 다시 보여 줍니다.
  const reroll = () => {
    setRolls((prev) => ({ ...prev, [teamId]: (prev[teamId] || 0) + 1 }))
    open()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const { busy, save, imageDialog } = useCardImage(cardRef, 'baseball-fortune.png', '오늘의 야구 운세')

  if (!opened.includes(teamId) || drawing) {
    return (
      <div className="fortune-start">
        <div className="fortune-date">{today.label}</div>
        <div className={`fortune-ball${drawing ? ' drawing' : ''}`} aria-hidden="true">
          ⚾
        </div>
        {drawing ? (
          <>
            <p className="fortune-drawing" aria-live="polite">
              <strong style={{ color: team.color }}>{team.name}</strong> 팬의
              <br />
              {DRAW_STEPS[step]}
              <span className="fortune-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </p>
            <div className="fortune-bar">
              <span style={{ animationDuration: `${DRAW_MS}ms`, background: team.color }} />
            </div>
          </>
        ) : (
          <>
            <p>
              <strong style={{ color: team.color }}>{team.name}</strong> 팬의
              <br />
              오늘 운세를 뽑아 볼까요?
            </p>
            <button className="primary fortune-open" onClick={open}>
              오늘의 운세 보기
            </button>
          </>
        )}
        <p className="quiz-fine">마음에 안 들면 결과 화면에서 다시 뽑을 수 있어요.</p>
      </div>
    )
  }

  const f = makeFortune(today.key, teamId, PLAYERS[teamId], rolls[teamId] || 0)

  return (
    <>
      <div className="card fortune-card" ref={cardRef} style={{ '--tc': team.color }}>
        <div className="card-title">TODAY&apos;S BASEBALL FORTUNE</div>
        <div className="fortune-body">
          <div className="fortune-date">{today.label}</div>
          <div className="fortune-team">{team.name}</div>

          <div className="fortune-score">
            <span className="fortune-num">{f.score}</span>
            <span className="fortune-unit">점</span>
            <span className="fortune-level">{f.level}</span>
          </div>

          {f.lucky && (
            <div className="fortune-lucky">
              <div className="fortune-cap">오늘의 행운 선수</div>
              <div className="fortune-figure">
                <img
                  src={`${BASE}players/${teamId}-${f.lucky.pos === '투수' ? 'pitcher' : 'batter'}.png`}
                  alt=""
                  draggable="false"
                />
              </div>
              <div className="fortune-name">{f.lucky.name}</div>
            </div>
          )}

          <ul className="fortune-stats">
            {f.stats.map((s) => (
              <li key={s.name}>
                <div className="fortune-stat-row">
                  <span>
                    {s.name} <small>{s.hint}</small>
                  </span>
                  <Stars n={s.stars} />
                </div>
                <div className="fortune-stat-line">{s.line}</div>
              </li>
            ))}
          </ul>

          <p className="fortune-msg">{f.message}</p>
          <p className="fortune-foot">재미로 보는 운세예요. 실제 경기 결과와는 무관해요.</p>
        </div>
      </div>

      <div className="actions">
        <button className="primary" onClick={save} disabled={busy}>
          {busy ? '만드는 중...' : '운세 이미지로 저장 / 공유'}
        </button>
        <button className="ghost" onClick={reroll}>
          다시 뽑기
        </button>
      </div>
      <p className="quiz-fine">다른 구단을 고르면 그 팀 팬의 운세도 볼 수 있어요.</p>
      {imageDialog}
    </>
  )
}
