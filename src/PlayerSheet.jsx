import { useState } from 'react'
import { PLAYERS } from './data'

// 선수 고르는 바텀시트. tabs가 1개면 탭 없이 그 포지션 목록만 보여줍니다.
// usedKeys: 이미 다른 자리에 들어간 선수(라인업에서 중복 방지용)
export default function PlayerSheet({ team, title, tabs, current, usedKeys, onPick, onClear, onClose }) {
  const [position, setPosition] = useState(tabs[0])
  const [customName, setCustomName] = useState('')
  const [customNumber, setCustomNumber] = useState('')

  const list = PLAYERS[team.id]?.[position] ?? []
  const keyOf = (p) => `${p.number}-${p.name}`

  const submitCustom = (e) => {
    e.preventDefault()
    const name = customName.trim()
    const number = customNumber.trim()
    if (!name || !number) return
    onPick({ number, name })
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sheet-head">
          <strong>
            <span style={{ color: team.color }}>{team.name}</span>
            {title && <span className="sheet-title"> · {title}</span>}
          </strong>
          <button className="close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>

        {tabs.length > 1 && (
          <div className="tabs">
            {tabs.map((pos) => (
              <button key={pos} className={pos === position ? 'on' : ''} onClick={() => setPosition(pos)}>
                {pos}
              </button>
            ))}
          </div>
        )}

        <ul className="players">
          {list.length === 0 && <li className="empty">등록된 선수가 없어요. 아래에서 직접 입력해 보세요.</li>}
          {list.map((p) => {
            const used = usedKeys?.has(keyOf(p)) && !(current && keyOf(current) === keyOf(p))
            return (
              <li key={keyOf(p)}>
                <button onClick={() => onPick(p)} disabled={used} className={used ? 'used' : ''}>
                  <span className="num">{p.number}</span>
                  <span>{p.name}</span>
                </button>
              </li>
            )
          })}
        </ul>

        <form className="custom" onSubmit={submitCustom}>
          <input
            placeholder="등번호"
            inputMode="numeric"
            maxLength={3}
            value={customNumber}
            onChange={(e) => setCustomNumber(e.target.value.replace(/\D/g, ''))}
          />
          <input placeholder="이름" maxLength={6} value={customName} onChange={(e) => setCustomName(e.target.value)} />
          <button type="submit">직접 추가</button>
        </form>

        {current && (
          <button className="remove" onClick={onClear}>
            이 자리 비우기
          </button>
        )}
      </div>
    </div>
  )
}
