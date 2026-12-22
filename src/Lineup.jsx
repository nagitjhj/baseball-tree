import { useEffect, useRef, useState } from 'react'
import { TEAMS } from './data'
import Shirt from './Shirt'
import PlayerSheet from './PlayerSheet'
import { ConfirmDialog, useCardImage } from './Modal'

// 그라운드 이미지(public/ground.png, 900x1000) 위 10개 자리. 좌표는 이미지 기준 왼쪽 %, 위쪽 %.
// 그라운드 이미지를 바꾸면 이 좌표만 조정하면 됩니다.
// pos: 목록에서 보여줄 선수 종류(투수 / 야수), tag: 자리 이름표
const SLOTS = [
  { tag: '선발', full: '선발 투수', pos: '투수', x: 50.0, y: 65.0 },
  { tag: '포수', full: '포수', pos: '야수', x: 50.0, y: 89.5 },
  { tag: '1루', full: '1루수', pos: '야수', x: 68.3, y: 61.0 },
  { tag: '2루', full: '2루수', pos: '야수', x: 60.0, y: 48.0 },
  { tag: '유격', full: '유격수', pos: '야수', x: 40.0, y: 48.0 },
  { tag: '3루', full: '3루수', pos: '야수', x: 31.7, y: 61.0 },
  { tag: '좌익', full: '좌익수', pos: '야수', x: 25.0, y: 34.5 },
  { tag: '중견', full: '중견수', pos: '야수', x: 50.0, y: 25.5 },
  { tag: '우익', full: '우익수', pos: '야수', x: 75.0, y: 34.5 },
  { tag: '지명', full: '지명타자', pos: '야수', x: 87.8, y: 89.5 },
]
const SLOT_COUNT = SLOTS.length
const STORAGE_KEY = 'baseball-lineup-v1'
const BASE = import.meta.env.BASE_URL
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))
const keyOf = (p) => `${p.number}-${p.name}`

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

export default function Lineup({ teamId }) {
  const [slots, setSlots] = useState(loadSlots)
  const [activeSlot, setActiveSlot] = useState(null)
  const cardRef = useRef(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const team = teamById[teamId]

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ slots }))
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [slots])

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

  const { busy, save, imageDialog } = useCardImage(cardRef, 'baseball-lineup.png', '내 야구 라인업')

  // 같은 팀 선수가 다른 자리에 이미 있으면 목록에서 눌리지 않게 합니다.
  const usedKeys = new Set(slots.filter((p, i) => p && p.teamId === teamId && i !== activeSlot).map(keyOf))

  return (
    <>
      <div className="card" ref={cardRef}>
        <div className="card-title">MY BASEBALL LINEUP</div>
        <div className="field lineup">
          <img className="field-img" src={`${BASE}ground.png`} alt="" draggable="false" />
          {SLOTS.map((s, i) => {
            const p = slots[i]
            return (
              <button
                key={s.tag}
                className={`slot${p ? ' filled' : ''}`}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                onClick={() => setActiveSlot(i)}
                aria-label={p ? `${s.full} ${p.number} ${p.name} 바꾸기` : `${s.full} 선택`}
              >
                {p ? (
                  <Shirt teamId={p.teamId} number={p.number} name={p.name} />
                ) : (
                  <span className={`plus pos${s.tag === '지명' ? ' dh' : ''}`}>{s.tag}</span>
                )}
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
          title={SLOTS[activeSlot].full}
          tabs={[SLOTS[activeSlot].pos]}
          current={slots[activeSlot]}
          usedKeys={usedKeys}
          onPick={place}
          onClear={() => place(null)}
          onClose={() => setActiveSlot(null)}
        />
      )}
      {confirmClear && (
        <ConfirmDialog
          title="라인업을 모두 비울까요?"
          text="세워 둔 선수가 모두 사라져요."
          confirmLabel="모두 비우기"
          onConfirm={() => setSlots(Array(SLOT_COUNT).fill(null))}
          onClose={() => setConfirmClear(false)}
        />
      )}

      {imageDialog}
    </>
  )
}
