import { useState } from 'react'
import { makeCardImage } from './saveImage'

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

// 만든 이미지를 보여 주고 공유하기 / 이미지 저장 버튼을 따로 둡니다.
// 공유하기: 이미지 파일 공유가 되는 기기(대부분의 휴대폰)는 기기 공유 창(카카오톡, 인스타그램 등)을 띄우고,
// 안 되는 기기(PC 등)는 SNS 공유 버튼(X, 페이스북, 링크 복사)을 보여 줍니다.
function ImagePreview({ title, preview, onClose, onError }) {
  const [sns, setSns] = useState(false)
  const [copied, setCopied] = useState(false)
  const url = siteUrl()
  const text = `${title} - ${SHARE_TEXT}`

  const share = async () => {
    if (!canShareFile(preview.file)) {
      setSns((v) => !v)
      return
    }
    try {
      await navigator.share({ files: [preview.file], title })
    } catch (e) {
      if (e?.name !== 'AbortError') {
        // 파일 공유가 막히면 SNS 공유 버튼으로 대신합니다.
        setSns(true)
        console.error(e)
      }
    }
  }

  const shareLinkNative = async () => {
    try {
      await navigator.share({ title, text, url })
    } catch (e) {
      if (e?.name !== 'AbortError') console.error(e)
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
          <button className="primary" onClick={share}>
            공유하기
          </button>
          <button className="ghost" onClick={download}>
            이미지 저장
          </button>
        </div>

        {sns && (
          <div className="sns">
            <p className="sns-tip">이미지는 "이미지 저장"으로 받은 뒤 함께 올려 주세요.</p>
            <div className="sns-buttons">
              <button
                className="sns-x"
                onClick={() =>
                  openPopup(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`)
                }
              >
                X
              </button>
              <button
                className="sns-fb"
                onClick={() => openPopup(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)}
              >
                페이스북
              </button>
              {navigator.share && (
                <button className="sns-more" onClick={shareLinkNative}>
                  다른 앱
                </button>
              )}
              <button className="sns-link" onClick={copyLink}>
                {copied ? '복사했어요!' : '링크 복사'}
              </button>
            </div>
          </div>
        )}
      </div>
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
