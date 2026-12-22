import { useEffect, useState } from 'react'
import { makeCardImage } from './saveImage'
import { loadKakao, shareKakao } from './kakao'

// 확인 창 (window.confirm 대신)
export function ConfirmDialog({ title, text, confirmLabel = '확인', onConfirm, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet confirm" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">
        <div className="sheet-head">
          <strong>{title}</strong>
          <button className="close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        {text && <p className="confirm-text">{text}</p>}
        <div className="preview-actions">
          <button className="ghost" onClick={onClose}>
            취소
          </button>
          <button
            className="danger"
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

// 알림 창 (window.alert 대신)
export function AlertDialog({ title = '알림', text, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet confirm" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">
        <div className="sheet-head">
          <strong>{title}</strong>
          <button className="close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <p className="confirm-text alert-text">{text}</p>
        <div className="preview-actions">
          <button className="primary" onClick={onClose}>
            확인
          </button>
        </div>
      </div>
    </div>
  )
}

// 카카오톡, 인스타그램, 네이버 앱 등 '앱 안의 브라우저'는 파일 내려받기를 막아 두어 이미지 저장이 안 됩니다.
// (카카오톡은 "지원하지 않는 형식입니다"가 뜸) 이때는 외부 브라우저로 열도록 안내합니다.
function inAppBrowser() {
  const ua = navigator.userAgent
  if (/KAKAOTALK/i.test(ua)) return '카카오톡'
  if (/Instagram/i.test(ua)) return '인스타그램'
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return '페이스북'
  if (/NAVER\(inapp/i.test(ua)) return '네이버 앱'
  if (/DaumApps/i.test(ua)) return '다음 앱'
  if (/Line\//i.test(ua)) return '라인'
  if (/everytimeApp/i.test(ua)) return '에브리타임'
  if (/; wv\)/.test(ua)) return '앱'
  return null
}

const isAndroid = () => /Android/i.test(navigator.userAgent)

// 지금 페이지를 외부 브라우저로 엽니다. 못 여는 경우(아이폰의 카카오톡 외 앱)는 false
function openExternal(app) {
  const url = window.location.href
  if (app === '카카오톡') {
    window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`
    return true
  }
  if (isAndroid()) {
    const u = new URL(url)
    window.location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;end`
    return true
  }
  return false
}

function InAppDialog({ app, onClose }) {
  const canOpen = app === '카카오톡' || isAndroid()
  return (
    <div className="overlay share-overlay" onClick={(e) => (e.stopPropagation(), onClose())}>
      <div className="sheet confirm" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">
        <div className="sheet-head">
          <strong>{app} 안에서는 저장이 안 돼요</strong>
          <button className="close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <p className="confirm-text alert-text">
          {canOpen
            ? '외부 브라우저(크롬, 사파리)로 열어서 다시 만들어 저장해 주세요. (앱과 브라우저는 저장 공간이 달라서 만든 내용이 넘어가지 않아요)\n(위 이미지를 길게 눌러 저장해 봐도 돼요)'
            : '화면 오른쪽 위나 아래의 ⋯ 메뉴에서 "Safari로 열기"(또는 "다른 브라우저로 열기")를 눌러 주세요.\n(위 이미지를 길게 눌러 저장해 봐도 돼요)'}
        </p>
        <div className="preview-actions">
          <button className="ghost" onClick={onClose}>
            닫기
          </button>
          {canOpen && (
            <button className="primary" onClick={() => openExternal(app)}>
              외부 브라우저로 열기
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const canShareFile = (file) => !!(navigator.canShare && navigator.canShare({ files: [file] }))

// 공유할 사이트 주소: index.html의 canonical 주소, 없으면 지금 주소
const siteUrl = () => document.querySelector('link[rel="canonical"]')?.href || window.location.origin + window.location.pathname

const SHARE_TEXT = '야구 팬 놀이터에서 나만의 이미지를 만들어 보세요!'

function openPopup(url) {
  window.open(url, '_blank', 'noopener,noreferrer,width=600,height=560')
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // http 주소 등 clipboard를 못 쓰는 환경
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

// 만든 이미지를 보여 주고 공유하기 / 이미지 저장 버튼을 둡니다.
// 공유하기를 누르면 공유 창(유튜브 공유 창처럼)이 뜹니다.
// - 카카오톡: 만든 이미지가 들어간 카카오톡 메시지 (PC는 카카오 로그인 창이 뜸)
// - X: 링크만 공유
// - 더보기: 이미지 파일 공유가 되는 기기(대부분의 휴대폰)에서만 보이고, 기기 공유 창(인스타그램 등)을 띄움
// - 아래 주소 칸의 복사: 링크 복사
function ImagePreview({ title, preview, onClose, onError }) {
  const [shareOpen, setShareOpen] = useState(false)
  const [inAppNotice, setInAppNotice] = useState(false)
  const inApp = inAppBrowser()
  const [copied, setCopied] = useState(false)
  const [kakaoBusy, setKakaoBusy] = useState(false)
  const url = siteUrl()
  const text = `${title} - ${SHARE_TEXT}`
  const nativeShare = canShareFile(preview.file)

  // 카카오 버튼을 누르면 바로 열리도록 SDK를 미리 불러 둡니다.
  useEffect(() => {
    loadKakao().catch(() => {})
  }, [])

  const share = async () => {
    try {
      await navigator.share({ files: [preview.file], title })
    } catch (e) {
      if (e?.name !== 'AbortError') {
        onError('공유하지 못했어요. 아래 버튼으로 공유하거나 "이미지 저장"을 눌러 주세요.')
        console.error(e)
      }
    }
  }

  const kakao = async () => {
    if (kakaoBusy) return
    setKakaoBusy(true)
    try {
      await shareKakao({ file: preview.file, dataUrl: preview.dataUrl, title, description: SHARE_TEXT, url })
    } catch (e) {
      onError('카카오톡 공유를 열지 못했어요. 잠시 후 다시 시도해 주세요.')
      console.error(e)
    } finally {
      setKakaoBusy(false)
    }
  }

  const copyLink = async () => {
    if (await copyText(url)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } else {
      onError(`링크를 복사하지 못했어요. 주소를 직접 복사해 주세요.\n${url}`)
    }
  }

  const download = () => {
    if (inApp) {
      setInAppNotice(true)
      return
    }
    const blobUrl = URL.createObjectURL(preview.file)
    const a = document.createElement('a')
    a.href = blobUrl
    a.download = preview.file.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000)
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet preview" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sheet-head">
          <strong>{title}</strong>
          <button className="close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <img className="preview-img" src={preview.dataUrl} alt={`${title} 이미지`} />
        <p className="preview-tip">저장이 안 되면 이미지를 길게 눌러 저장해 주세요.</p>
        <div className="preview-actions">
          <button className="primary" onClick={() => setShareOpen(true)}>
            공유하기
          </button>
          <button className="ghost" onClick={download}>
            이미지 저장
          </button>
        </div>
      </div>

      {inAppNotice && <InAppDialog app={inApp} onClose={() => setInAppNotice(false)} />}

      {shareOpen && (
        <div className="overlay share-overlay" onClick={(e) => (e.stopPropagation(), setShareOpen(false))}>
          <div className="sheet share-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="sheet-head">
              <strong>공유하기</strong>
              <button className="close" onClick={() => setShareOpen(false)} aria-label="닫기">
                ✕
              </button>
            </div>

            <div className="share-icons">
              <button onClick={kakao} disabled={kakaoBusy}>
                <span className="share-icon kakao" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="26" height="26">
                    <path fill="#191919" d="M12 4C6.9 4 3 7.2 3 11.1c0 2.5 1.6 4.6 4 5.9l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.4 0 .8.1 1.2.1 5.1 0 9-3.2 9-7.1S17.1 4 12 4z" />
                  </svg>
                </span>
                {kakaoBusy ? '여는 중...' : '카카오톡'}
              </button>
              <button
                onClick={() =>
                  openPopup(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`)
                }
              >
                <span className="share-icon x" aria-hidden="true">
                  X
                </span>
                X
              </button>
              {nativeShare && (
                <button onClick={share}>
                  <span className="share-icon more" aria-hidden="true">
                    ⋯
                  </span>
                  더보기
                </button>
              )}
            </div>

            <div className="share-link">
              <input value={url} readOnly onFocus={(e) => e.target.select()} aria-label="공유 주소" />
              <button className="primary" onClick={copyLink}>
                {copied ? '복사됨' : '복사'}
              </button>
            </div>
            <p className="share-tip">카카오톡은 이미지가 함께 가고, X는 링크만 올라가요.</p>
          </div>
        </div>
      )}
    </div>
  )
}

// 카드 이미지 만들기 → 미리보기 창 → 공유/저장. 오류는 알림 창으로 보여 줍니다.
// 사용: const { busy, save, imageDialog } = useCardImage(cardRef, 'file.png', '제목')
//       ...화면 어딘가에 {imageDialog}
export function useCardImage(cardRef, fileName, title, options) {
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)

  const save = async () => {
    if (busy) return
    setBusy(true)
    try {
      setPreview(await makeCardImage(cardRef.current, fileName, options))
    } catch (e) {
      setError('이미지를 만들지 못했어요. 다시 시도해 주세요.')
      console.error(e)
    } finally {
      setBusy(false)
    }
  }

  const imageDialog = (
    <>
      {preview && <ImagePreview title={title} preview={preview} onClose={() => setPreview(null)} onError={setError} />}
      {error && <AlertDialog text={error} onClose={() => setError(null)} />}
    </>
  )

  return { busy, save, imageDialog }
}
