import { useEffect, useRef, useState } from 'react'
import { TEAMS } from './data'
import Shirt from './Shirt'
import PlayerSheet from './PlayerSheet'
import { ConfirmDialog, useCardImage } from './Modal'

// 트리 이미지 위 15개 자리 (이미지 기준 왼쪽 %, 위쪽 %). 1·2·3·4·5개씩 5줄.
// 트리 이미지를 바꾸면 이 좌표만 조정하면 됩니다.
const SLOTS = [
  { x: 50.0, y: 23.5 },
  { x: 41.1, y: 36.0 }, { x: 58.9, y: 36.0 },
  { x: 34.8, y: 50.3 }, { x: 50.0, y: 50.3 }, { x: 65.2, y: 50.3 },
  { x: 28.6, y: 63.5 }, { x: 42.9, y: 63.5 }, { x: 57.1, y: 63.5 }, { x: 71.4, y: 63.5 },
  { x: 17.9, y: 76.0 }, { x: 34.0, y: 76.0 }, { x: 50.0, y: 76.0 }, { x: 66.0, y: 76.0 }, { x: 82.1, y: 76.0 },
]
const SLOT_COUNT = SLOTS.length
const STORAGE_KEY = 'baseball-tree-v2'
const BASE = import.meta.env.BASE_URL
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))

function loadSlots() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      if (Array.isArray(p.slots) && p.slots.length === SLOT_COUNT) return p.slots
    }
  } catch {
    /* 저장된 값이 없거나 깨진 경우 기본값 사용 */
  }
  return Array(SLOT_COUNT).fill(null)
}

export default function Tree({ teamId }) {
  const [slots, setSlots] = useState(loadSlots)
  const [activeSlot, setActiveSlot] = useState(null)
  const cardRef = useRef(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const team = teamById[teamId]

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ slots, teamId }))
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [slots, teamId])

  const place = (player) => {
    setSlots((prev) => {
      const next = [...prev]
      next[activeSlot] = player ? { teamId, number: player.number, name: player.name } : null
      return next
    })
    setActiveSlot(null)
  }

  const clearAll = () => {
    setConfirmClear(true)
  }

  const { busy, save, imageDialog } = useCardImage(cardRef, 'baseball-tree.png', '내 야구 트리', { hideClass: 'plus' })

  return (
    <>
      <div className="card" ref={cardRef}>
        <div className="card-title">MY BASEBALL TREE</div>
        <div className="tree">
          <img className="tree-img" src={`${BASE}tree.png`} alt="" draggable="false" />
          {SLOTS.map((pos, i) => {
            const p = slots[i]
            return (
              <button
                key={i}
                className={`slot${p ? ' filled' : ''}`}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                onClick={() => setActiveSlot(i)}
                aria-label={p ? `${p.number} ${p.name} 바꾸기` : '선수 추가'}
              >
                {p ? <Shirt teamId={p.teamId} number={p.number} name={p.name} /> : <span className="plus">+</span>}
              </button>
            )
          })}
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

      {activeSlot !== null && (
        <PlayerSheet
          team={team}
          tabs={['투수', '야수']}
          current={slots[activeSlot]}
          onPick={place}
          onClear={() => place(null)}
          onClose={() => setActiveSlot(null)}
        />
      )}
      {confirmClear && (
        <ConfirmDialog
          title="트리를 모두 비울까요?"
          text="걸어 둔 선수가 모두 사라져요."
          confirmLabel="모두 비우기"
          onConfirm={() => setSlots(Array(SLOT_COUNT).fill(null))}
          onClose={() => setConfirmClear(false)}
        />
      )}

      {imageDialog}
    </>
  )
}
