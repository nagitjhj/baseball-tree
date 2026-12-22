import { useEffect, useRef, useState } from 'react'
import { TEAMS } from './data'
import { todayKST } from './fortuneData'
import { ConfirmDialog, useCardImage } from './Modal'

const STORAGE_KEY = 'baseball-attend-v1'
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))
const RESULTS = [
  { id: 'W', label: '승' },
  { id: 'D', label: '무' },
  { id: 'L', label: '패' },
]

function loadRecords() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (raw && Array.isArray(raw.records)) {
      return raw.records.filter((r) => teamById[r.teamId] && teamById[r.opp] && ['W', 'D', 'L'].includes(r.result))
    }
  } catch {
    /* 기본값 사용 */
  }
  return []
}

// 승률은 KBO 방식처럼 무승부를 빼고 계산합니다. (승 / (승 + 패))
const rateOf = (w, l) => (w + l === 0 ? null : (w / (w + l)) * 100)

function badgeOf(rate) {
  if (rate === null) return '무승부만 모은 평화주의자'
  if (rate >= 60) return '승리요정'
  if (rate >= 50) return '든든한 직관러'
  if (rate >= 40) return '열정 직관러'
  return '의리의 직관러'
}

const fmtDate = (d) => d.replaceAll('-', '.')

export default function Attend({ teamId }) {
  const [records, setRecords] = useState(loadRecords)
  const [date, setDate] = useState(() => todayKST().key)
  const [oppPick, setOppPick] = useState('')
  const [result, setResult] = useState('W')
  const cardRef = useRef(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const team = teamById[teamId]

  const others = TEAMS.filter((t) => t.id !== teamId)
  const opp = others.some((t) => t.id === oppPick) ? oppPick : others[0].id

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ records }))
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [records])

  // 같은 날짜는 추가한 순서를 유지합니다. (sort는 안정 정렬)
  const mine = records.filter((r) => r.teamId === teamId).sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? -1 : 1))

  const add = (e) => {
    e.preventDefault()
    if (!date) return
    setRecords((prev) => [...prev, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, teamId, date, opp, result }])
  }
  const remove = (id) => setRecords((prev) => prev.filter((r) => r.id !== id))
  const clearTeam = () => {
    setConfirmClear(true)
  }

  const { busy, save, imageDialog } = useCardImage(cardRef, 'baseball-attend.png', '나의 직관 승률 카드')

  const w = mine.filter((r) => r.result === 'W').length
  const d = mine.filter((r) => r.result === 'D').length
  const l = mine.filter((r) => r.result === 'L').length
  const rate = rateOf(w, l)

  // 상대 구단별로 2경기 이상 가 본 경우 중 승률이 가장 높은 상대
  let best = null
  for (const t of others) {
    const g = mine.filter((r) => r.opp === t.id)
    const gw = g.filter((r) => r.result === 'W').length
    const gl = g.filter((r) => r.result === 'L').length
    const gr = rateOf(gw, gl)
    if (g.length >= 2 && gr !== null && (!best || gr > best.rate || (gr === best.rate && g.length > best.games))) {
      best = { team: t, rate: gr, w: gw, l: gl, games: g.length }
    }
  }

  const recent = mine.slice(-10)

  return (
    <>
      {mine.length === 0 ? (
        <div className="attend-empty">
          <div className="fortune-ball" aria-hidden="true">🎟️</div>
          <p>
            <strong style={{ color: team.color }}>{team.name}</strong> 직관 기록이 아직 없어요.
            <br />
            아래에서 직관 간 경기를 추가해 보세요.
          </p>
        </div>
      ) : (
        <div className="card attend-card" ref={cardRef} style={{ '--tc': team.color }}>
          <div className="card-title">MY GAME DAY RECORD</div>
          <div className="attend-body">
            <div className="fortune-team">{team.name}</div>
            <div className="attend-label">나의 직관 승률</div>
            <div className="attend-rate">
              {rate === null ? '-' : rate.toFixed(1)}
              {rate !== null && <span>%</span>}
            </div>
            <div className="fortune-level attend-badge">{badgeOf(rate)}</div>
            <div className="attend-record">
              직관 {mine.length}경기 · {w}승 {d}무 {l}패
            </div>

            <div className="attend-dots" aria-label="최근 직관 결과">
              {recent.map((r) => (
                <span key={r.id} className={`dot ${r.result}`}>
                  {RESULTS.find((x) => x.id === r.result).label}
                </span>
              ))}
            </div>
            <div className="attend-dots-cap">최근 {recent.length}경기 (왼쪽이 오래된 경기)</div>

            {best && (
              <div className="attend-best">
                가장 잘 맞는 상대 <strong>{best.team.name}</strong>
                <br />
                {best.w}승 {best.l}패 ({best.rate.toFixed(0)}%)
              </div>
            )}
          </div>
        </div>
      )}

      {mine.length > 0 && (
        <div className="actions">
          <button className="primary" onClick={save} disabled={busy}>
            {busy ? '만드는 중...' : '카드 이미지로 저장 / 공유'}
          </button>
        </div>
      )}

      <form className="attend-form" onSubmit={add}>
        <div className="attend-form-title">직관 기록 추가</div>
        <label>
          <span>날짜</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>
          <span>상대 팀</span>
          <select value={opp} onChange={(e) => setOppPick(e.target.value)}>
            {others.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <div className="attend-results" role="group" aria-label="경기 결과">
          {RESULTS.map((r) => (
            <button type="button" key={r.id} className={`${r.id}${result === r.id ? ' on' : ''}`} onClick={() => setResult(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
        <button type="submit" className="primary attend-add">
          추가하기
        </button>
      </form>

      {mine.length > 0 && (
        <div className="attend-list">
          <div className="attend-list-head">
            <strong>기록 {mine.length}건</strong>
            <button className="attend-clear" onClick={clearTeam}>
              모두 지우기
            </button>
          </div>
          <ul>
            {[...mine].reverse().map((r) => (
              <li key={r.id}>
                <span className="attend-date">{fmtDate(r.date)}</span>
                <span className="attend-vs">vs {teamById[r.opp].name}</span>
                <span className={`attend-res ${r.result}`}>{RESULTS.find((x) => x.id === r.result).label}</span>
                <button onClick={() => remove(r.id)} aria-label="기록 삭제">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="quiz-fine">기록은 이 기기의 브라우저에만 저장돼요. 구단을 바꾸면 그 구단 기록이 따로 보여요.</p>
      {confirmClear && (
        <ConfirmDialog
          title={`${team.name} 직관 기록을 모두 지울까요?`}
          text="지운 기록은 되돌릴 수 없어요."
          confirmLabel="모두 지우기"
          onConfirm={() => setRecords((prev) => prev.filter((r) => r.teamId !== teamId))}
          onClose={() => setConfirmClear(false)}
        />
      )}

      {imageDialog}
    </>
  )
}
