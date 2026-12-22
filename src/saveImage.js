import { toPng } from 'html-to-image'

// 카드 영역을 PNG로 만듭니다. 실패하면 예외를 던집니다.
// (이미지 생성에 시간이 걸려 버튼 클릭 권한이 만료되므로, 공유/저장은 미리보기 창의 버튼에서 따로 합니다.)
// hideClass: 이미지에 넣지 않을 요소의 클래스 (예: 트리 빈 자리의 + 표시)
export async function makeCardImage(node, fileName, { hideClass } = {}) {
  const opts = {
    pixelRatio: 2,
    // 저장 이미지는 모서리를 각지게 해서 귀퉁이에 흰 배경이 보이지 않게 합니다.
    style: { borderRadius: '0' },
    filter: (n) => !(hideClass && n.classList && n.classList.contains(hideClass)),
  }
  // Safari는 첫 변환에서 이미지가 빠지는 경우가 있어 한 번 미리 돌립니다.
  await toPng(node, opts).catch(() => {})
  const dataUrl = await toPng(node, opts)
  const blob = await (await fetch(dataUrl)).blob()
  const file = new File([blob], fileName, { type: 'image/png' })
  return { dataUrl, file }
}
