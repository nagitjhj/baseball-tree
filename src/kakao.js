// 카카오톡 공유 (PC, 휴대폰 모두). developers.kakao.com 의 "야구 팬 놀이터" 앱 JavaScript 키를 씁니다.
// 앱 설정의 Web 플랫폼(사이트 도메인)에 https://dugoutdoodle.com 과 http://localhost:5173 이 등록돼 있어야 동작합니다.
const KAKAO_JS_KEY = '0e982e09a9c2e779ca47291791ce6a29'
const SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js'
const SDK_INTEGRITY = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj'

let loading = null

// 카카오 SDK를 한 번만 불러와 초기화합니다. (공유 창이 열릴 때 미리 불러 둡니다)
export function loadKakao() {
  if (window.Kakao?.isInitialized?.()) return Promise.resolve(window.Kakao)
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = SDK_URL
      s.integrity = SDK_INTEGRITY
      s.crossOrigin = 'anonymous'
      s.onload = () => {
        try {
          if (!window.Kakao.isInitialized()) window.Kakao.init(KAKAO_JS_KEY)
          resolve(window.Kakao)
        } catch (e) {
          reject(e)
        }
      }
      s.onerror = () => {
        loading = null
        reject(new Error('카카오 SDK를 불러오지 못했어요.'))
      }
      document.head.appendChild(s)
    })
  }
  return loading
}

const imageSize = (dataUrl) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => resolve(null)
    img.src = dataUrl
  })

const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))])

// 만든 이미지를 카카오 서버에 올려 그 이미지가 들어간 메시지로 보냅니다.
// 올리기가 늦거나 실패하면 사이트 대표 이미지(og.png)로 보냅니다.
// (버튼을 누른 뒤 너무 오래 걸리면 브라우저가 카카오 공유 창을 막기 때문에 3초까지만 기다립니다)
export async function shareKakao({ file, dataUrl, title, description, url }) {
  const Kakao = await loadKakao()
  let imageUrl = new URL('/og.png', url).href
  let imageWidth = 1200
  let imageHeight = 630
  try {
    const dt = new DataTransfer()
    dt.items.add(file)
    const [res, size] = await withTimeout(Promise.all([Kakao.Share.uploadImage({ file: dt.files }), imageSize(dataUrl)]), 3000)
    imageUrl = res.infos.original.url
    if (size) ({ width: imageWidth, height: imageHeight } = size)
  } catch (e) {
    console.warn('카카오 이미지 올리기 실패, 대표 이미지로 보냅니다.', e)
  }
  Kakao.Share.sendDefault({
    objectType: 'feed',
    content: {
      title,
      description,
      imageUrl,
      imageWidth,
      imageHeight,
      link: { mobileWebUrl: url, webUrl: url },
    },
    buttons: [{ title: '나도 만들어 보기', link: { mobileWebUrl: url, webUrl: url } }],
  })
}
