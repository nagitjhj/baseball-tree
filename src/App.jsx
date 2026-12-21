import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { TEAMS, PLAYERS } from './data'
import './App.css'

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

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      if (Array.isArray(p.slots) && p.slots.length === SLOT_COUNT && teamById[p.teamId]) return p
    }
  } catch {
    /* 저장된 값이 없거나 깨진 경우 기본값 사용 */
  }
  return { slots: Array(SLOT_COUNT).fill(null), teamId: TEAMS[0].id }
}

// 티셔츠 이미지 위에 이름(위)과 등번호(아래)를 얹습니다.
function Shirt({ teamId, number, name }) {
  const len = [...String(name)].length
  const nameClass = len <= 3 ? 'n3' : len === 4 ? 'n4' : len === 5 ? 'n5' : 'n6'
  const wide = String(number).length >= 3 ? ' wide' : ''
  return (
    <span className="shirt">
      <img src={`${BASE}shirts/${teamId}.png`} alt="" draggable="false" />
      <span className={`shirt-name ${nameClass}`}>{name}</span>
      <span className={`shirt-num${wide}`}>{number}</span>
    </span>
  )
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [activeSlot, setActiveSlot] = useState(null)
  const [position, setPosition] = useState('투수')
  const [customName, setCustomName] = useState('')
  const [customNumber, setCustomNumber] = useState('')
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const cardRef = useRef(null)

  const { slots, teamId } = state
  const team = teamById[teamId]

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [state])

  const setTeam = (id) => setState((s) => ({ ...s, teamId: id }))

  const placePlayer = (index, player) => {
    setState((s) => {
      const next = [...s.slots]
      next[index] = player ? { teamId: s.teamId, number: player.number, name: player.name } : null
      return { ...s, slots: next }
    })
    setActiveSlot(null)
    setCustomName('')
    setCustomNumber('')
  }

  const clearAll = () => {
    setState((s) => ({ ...s, slots: Array(SLOT_COUNT).fill(null) }))
    setConfirmClear(false)
  }

  // 1단계: 이미지를 만들어 미리보기 창에 띄웁니다.
  // (이미지 생성에 시간이 걸려 버튼 클릭 권한이 만료되므로, 공유/저장은 미리보기 창의 버튼에서 따로 합니다.)
  const makeImage = async () => {
    if (busy) return
    setBusy(true)
    try {
      const node = cardRef.current
      const opts = {
        pixelRatio: 2,
        // 저장 이미지는 모서리를 각지게 해서 귀퉁이에 흰 배경이 보이지 않게 합니다.
        style: { borderRadius: '0' },
        // 빈 자리의 + 표시는 이미지에 넣지 않습니다.
        filter: (n) => !(n.classList && n.classList.contains('plus')),
      }
      // Safari는 첫 변환에서 이미지가 빠지는 경우가 있어 한 번 미리 돌립니다.
      await toPng(node, opts).catch(() => {})
      const dataUrl = await toPng(node, opts)
      const blob = await (await fetch(dataUrl)).blob()
      const file = new File([blob], 'baseball-tree.png', { type: 'image/png' })
      setPreview({ dataUrl, file })
    } catch (e) {
      alert('이미지를 만들지 못했어요. 다시 시도해 주세요.')
      console.error(e)
    } finally {
      setBusy(false)
    }
  }

  const canShareFile = (file) => !!(navigator.canShare && navigator.canShare({ files: [file] }))

  const shareImage = async () => {
    try {
      await navigator.share({ files: [preview.file], title: '내 야구 트리' })
    } catch (e) {
      if (e?.name !== 'AbortError') {
        alert('공유하지 못했어요. "이미지 저장"을 누르거나 이미지를 길게 눌러 저장해 주세요.')
        console.error(e)
      }
    }
  }

  const downloadImage = () => {
    const url = URL.createObjectURL(preview.file)
    const a = document.createElement('a')
    a.href = url
    a.download = 'baseball-tree.png'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  const list = PLAYERS[teamId]?.[position] ?? []

  const submitCustom = (e) => {
    e.preventDefault()
    const name = customName.trim()
    const number = customNumber.trim()
    if (!name || !number) return
    placePlayer(activeSlot, { number, name })
  }

  return (
    <div className="app">
      <h1 className="title">야구 트리 만들기</h1>
      <p className="sub">구단을 고르고, 트리의 자리를 눌러 선수를 걸어보세요.</p>

      <div className="teams" role="group" aria-label="구단 선택">
        {TEAMS.map((t) => (
          <button
            key={t.id}
            className={`team-btn${t.id === teamId ? ' on' : ''}`}
            style={{ '--tc': t.color }}
            onClick={() => setTeam(t.id)}
          >
            {t.name}
          </button>
        ))}
      </div>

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
                onClick={() => {
                  setPosition('투수')
                  setActiveSlot(i)
                }}
                aria-label={p ? `${p.number} ${p.name} 바꾸기` : '선수 추가'}
              >
                {p ? <Shirt teamId={p.teamId} number={p.number} name={p.name} /> : <span className="plus">+</span>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="actions">
        <button className="primary" onClick={makeImage} disabled={busy}>
          {busy ? '만드는 중...' : '이미지로 저장 / 공유'}
        </button>
        <button className="ghost" onClick={() => setConfirmClear(true)}>
          모두 비우기
        </button>
      </div>

      <p className="note">
        본 사이트는 KBO 및 각 구단과 무관한 팬 제작 페이지입니다. 구단 로고와 선수 사진은 사용하지 않습니다.
      </p>

      {confirmClear && (
        <div className="overlay" onClick={() => setConfirmClear(false)}>
          <div className="sheet confirm" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">
            <div className="sheet-head">
              <strong>트리를 모두 비울까요?</strong>
              <button className="close" onClick={() => setConfirmClear(false)} aria-label="닫기">
                ✕
              </button>
            </div>
            <p className="confirm-text">걸어 둔 선수가 모두 사라져요.</p>
            <div className="preview-actions">
              <button className="ghost" onClick={() => setConfirmClear(false)}>
                취소
              </button>
              <button className="danger" onClick={clearAll}>
                모두 비우기
              </button>
            </div>
          </div>
        </div>
      )}

      {preview && (
        <div className="overlay" onClick={() => setPreview(null)}>
          <div className="sheet preview" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="sheet-head">
              <strong>내 야구 트리</strong>
              <button className="close" onClick={() => setPreview(null)} aria-label="닫기">
                ✕
              </button>
            </div>
            <img className="preview-img" src={preview.dataUrl} alt="내 야구 트리 이미지" />
            <p className="preview-tip">저장이 안 되면 이미지를 길게 눌러 저장해 주세요.</p>
            <div className="preview-actions">
              {canShareFile(preview.file) && (
                <button className="primary" onClick={shareImage}>
                  공유하기
                </button>
              )}
              <button className="ghost" onClick={downloadImage}>
                이미지 저장
              </button>
            </div>
          </div>
        </div>
      )}

      {activeSlot !== null && (
        <div className="overlay" onClick={() => setActiveSlot(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="sheet-head">
              <strong style={{ color: team.color }}>{team.name}</strong>
              <button className="close" onClick={() => setActiveSlot(null)} aria-label="닫기">
                ✕
              </button>
            </div>

            <div className="tabs">
              {['투수', '야수'].map((pos) => (
                <button key={pos} className={pos === position ? 'on' : ''} onClick={() => setPosition(pos)}>
                  {pos}
                </button>
              ))}
            </div>

            <ul className="players">
              {list.length === 0 && <li className="empty">등록된 선수가 없어요. 아래에서 직접 입력해 보세요.</li>}
              {list.map((p) => (
                <li key={`${p.number}-${p.name}`}>
                  <button onClick={() => placePlayer(activeSlot, p)}>
                    <span className="num">{p.number}</span>
                    <span>{p.name}</span>
                  </button>
                </li>
              ))}
            </ul>

            <form className="custom" onSubmit={submitCustom}>
              <input
                placeholder="등번호"
                inputMode="numeric"
                maxLength={3}
                value={customNumber}
                onChange={(e) => setCustomNumber(e.target.value.replace(/\D/g, ''))}
              />
              <input
                placeholder="이름"
                maxLength={6}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
              <button type="submit">직접 추가</button>
            </form>

            {slots[activeSlot] && (
              <button className="remove" onClick={() => placePlayer(activeSlot, null)}>
                이 자리 비우기
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
