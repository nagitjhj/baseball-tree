const BASE = import.meta.env.BASE_URL

// 티셔츠 이미지 위에 이름(위)과 등번호(아래)를 얹습니다.
export default function Shirt({ teamId, number, name }) {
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
