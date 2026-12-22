import { useEffect, useRef, useState } from 'react'
import { TEAMS, PLAYERS } from './data'
import { ConfirmDialog, useCardImage } from './Modal'

const TIERS = [
  { id: 'S', color: '#ff7f7f' },
  { id: 'A', color: '#ffbf7f' },
  { id: 'B', color: '#ffdf7f' },
  { id: 'C', color: '#bfff7f' },
  { id: 'D', color: '#7fbfff' },
]
const STORAGE_KEY = 'baseball-tier-v1'
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))
const keyOf = (teamId, p) => `${teamId}:${p.number}-${p.name}`

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      if (Array.isArray(p.items)) {
        return p.items.filter((i) => teamById[i.teamId] && TIERS.some((t) => t.id === i.tier))
      }
    }
  } catch {
    /* 저장된 값이 없거나 깨진 경우 기본값 사용 */
  }
  return []
}

// 티어표에서는 등번호 없이 이름만 보여줍니다. (같은 이름 구분용으로 내부 key에는 등번호를 씁니다.)
function Chip({ teamId, name, onClick }) {
  return (
    <button className="chip" style={{ '--tc': teamById[teamId].color }} onClick={onClick}>
      {name}
    </button>
  )
}

// 구단을 바꿔 가며 선수를 담으면 여러 구단 선수가 한 티어표에 섞일 수 있습니다.
export default function Tier({ teamId }) {
  const [items, setItems] = useState(loadItems)
  const [position, setPosition] = useState('투수')
  const [picked, setPicked] = useState(null)
  const cardRef = useRef(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const team = teamById[teamId]

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }))
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [items])

  const placedKeys = new Set(items.map((i) => keyOf(i.teamId, i)))
  const pool = (PLAYERS[teamId]?.[position] ?? []).filter((p) => !placedKeys.has(keyOf(teamId, p)))

  // tierId가 null이면 티어표에서 빼서 선수 목록으로 되돌립니다.
  const setTier = (tierId) => {
    const key = keyOf(picked.teamId, picked)
    setItems((prev) => {
      const rest = prev.filter((i) => keyOf(i.teamId, i) !== key)
      return tierId ? [...rest, { teamId: picked.teamId, number: picked.number, name: picked.name, tier: tierId }] : rest
    })
    setPicked(null)
  }

  const clearAll = () => {
    setConfirmClear(true)
  }

  const { busy, save, imageDialog } = useCardImage(cardRef, 'baseball-tierlist.png', '내 선수 티어표')

  return (
    <>
      <div className="card tier-card" ref={cardRef}>
        <div className="card-title">MY PLAYER TIER LIST</div>
        <div className="tier-board">
          {TIERS.map((t) => (
            <div className="tier-row" key={t.id}>
              <div className="tier-label" style={{ background: t.color }}>
                {t.id}
              </div>
              <div className="tier-chips">
                {items
                  .filter((i) => i.tier === t.id)
                  .map((i) => (
                    <Chip key={keyOf(i.teamId, i)} {...i} onClick={() => setPicked(i)} />
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="actions">
        <button className="primary" onClick={save} disabled={busy}>
          {busy ? '만드는 중...' : '이미지로 저장 / 공유'}
        </button>
        <button className="ghost" onClick={clearAll}>
          모두 비우기
        </button>
      </div>

      <div className="tier-pool">
        <div className="tier-pool-head">
          <strong style={{ color: team.color }}>{team.name}</strong> 선수를 눌러 티어를 정하세요
        </div>
        <div className="tabs">
          {['투수', '야수'].map((pos) => (
            <button key={pos} className={pos === position ? 'on' : ''} onClick={() => setPosition(pos)}>
              {pos}
            </button>
          ))}
        </div>
        <div className="tier-pool-chips">
          {pool.length === 0 && <span className="tier-empty">이 구단의 {position}는 모두 배치했어요.</span>}
          {pool.map((p) => (
            <Chip key={keyOf(teamId, p)} teamId={teamId} name={p.name} onClick={() => setPicked({ teamId, ...p })} />
          ))}
        </div>
      </div>

      {picked && (
        <div className="overlay" onClick={() => setPicked(null)}>
          <div className="sheet tier-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="sheet-head">
              <strong>
                <span style={{ color: teamById[picked.teamId].color }}>{picked.name}</span>
              </strong>
              <button className="close" onClick={() => setPicked(null)} aria-label="닫기">
                ✕
              </button>
            </div>
            <div className="tier-picks">
              {TIERS.map((t) => (
                <button
                  key={t.id}
                  style={{ background: t.color }}
                  className={picked.tier === t.id ? 'now' : ''}
                  onClick={() => setTier(t.id)}
                >
                  {t.id}
                </button>
              ))}
            </div>
            {picked.tier && (
              <button className="remove" onClick={() => setTier(null)}>
                티어표에서 빼기
              </button>
            )}
          </div>
        </div>
      )}
      {confirmClear && (
        <ConfirmDialog
          title="티어표를 모두 비울까요?"
          text="배치한 선수가 모두 선수 목록으로 돌아가요."
          confirmLabel="모두 비우기"
          onConfirm={() => setItems([])}
          onClose={() => setConfirmClear(false)}
        />
      )}

      {imageDialog}
    </>
  )
}
