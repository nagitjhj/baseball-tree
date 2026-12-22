// 오늘의 야구 운세 문구. 재미로 보는 운세라 실제 경기 결과와는 무관합니다.
// 경기 결과를 예측하는 말은 넣지 않습니다. 야구에 빗댄 일상 이야기만 씁니다.
export const MESSAGES = {
  great: [
    '오늘은 뭘 해도 흥이 나는 날이에요. 응원가를 한 곡 더 크게 불러 보세요.',
    '야구장 가는 길부터 기분이 좋아지는 하루예요.',
    '작은 행운이 연달아 찾아오는 날이에요. 좋아하는 유니폼을 꺼내 입어 보세요.',
    '오늘 만난 사람에게 먼저 야구 이야기를 건네 보세요. 대화가 길어질 거예요.',
    '하이라이트 영상만 봐도 힘이 나는 하루가 될 거예요.',
    '오늘은 응원하는 마음이 그대로 돌아오는 날이에요.',
  ],
  good: [
    '무난하고 따뜻한 하루예요. 퇴근길에 하이라이트 한 편 어때요?',
    '좋아하는 선수 이름을 한 번 불러 보세요. 기분이 한결 가벼워져요.',
    '오늘은 천천히 즐기는 야구가 어울려요. 간식을 챙겨 보세요.',
    '친구에게 우리 팀 이야기를 건네기 좋은 날이에요.',
    '작은 응원이 큰 힘이 되는 날이에요. 마음껏 응원해 보세요.',
    '오늘은 기록 하나쯤 찾아보면 재미있는 발견을 할 수 있어요.',
  ],
  calm: [
    '조금 느긋하게 가도 괜찮은 날이에요. 야구는 길게 보는 거니까요.',
    '오늘은 잠깐 쉬어 가는 날이에요. 좋아하는 선수 영상으로 충전해 보세요.',
    '급할 것 없는 하루예요. 따뜻한 음료와 함께 야구 이야기를 읽어 보세요.',
    '무리하지 말고 편하게 응원하세요. 마음만으로도 충분해요.',
    '오늘은 조용히 응원하는 팬도 멋져요.',
    '차분하게 하루를 보내면 저녁에 좋은 일이 생길지도 몰라요.',
  ],
}

// 세부 운세. 야구 플레이에 빗댄 항목 4개를 별점(2~5개)과 한 줄 풀이로 보여 줍니다.
// hi: 별 5개, mid: 별 3~4개, lo: 별 2개일 때의 풀이 (그중 하나가 날짜별로 정해집니다)
export const STATS = [
  {
    name: '홈런운',
    hint: '큰 행운',
    hi: ['오늘 제대로 한 방 터지는 날!', '기다리던 큰 소식이 넘어올지도 몰라요.'],
    mid: ['잘 맞으면 담장까지 갈 수 있어요.', '크게 휘둘러 볼 만한 날이에요.'],
    lo: ['큰 스윙보다 짧게 끊어 치는 게 좋아요.', '한 방 욕심은 잠시 내려 두세요.'],
  },
  {
    name: '안타운',
    hint: '소소한 행운',
    hi: ['작은 좋은 일이 연속 안타처럼 이어져요.', '하는 일마다 깔끔하게 맞아떨어져요.'],
    mid: ['꾸준히 치다 보면 하나는 꼭 나와요.', '평범한 하루 속에 기분 좋은 일 하나.'],
    lo: ['오늘은 볼넷으로 나가도 충분해요.', '급하게 치지 말고 공을 끝까지 보세요.'],
  },
  {
    name: '도루운',
    hint: '기회 잡기',
    hi: ['지금이 뛸 타이밍! 망설이지 마세요.', '눈치 싸움에서 한 발 앞서는 날이에요.'],
    mid: ['좋은 스타트만 끊으면 살 수 있어요.', '기회가 보이면 조심스럽게 한 발.'],
    lo: ['오늘은 베이스에 붙어 있는 게 안전해요.', '무리한 주루는 금물, 다음 기회를 노려요.'],
  },
  {
    name: '세이브운',
    hint: '위기 넘기기',
    hi: ['어떤 위기도 깔끔하게 막아 내는 날!', '9회 말 만루도 삼진으로 끝낼 기세예요.'],
    mid: ['조금 흔들려도 결국 잘 막아 내요.', '침착하게 한 타자씩 상대하면 돼요.'],
    lo: ['오늘은 불펜을 아껴 두세요. 무리는 금물.', '어려운 일은 내일로 미뤄도 괜찮아요.'],
  },
]

export const LEVELS = [
  { min: 90, key: 'great', label: '대길' },
  { min: 75, key: 'good', label: '길' },
  { min: 0, key: 'calm', label: '소길' },
]

// 문자열 → 같은 입력이면 항상 같은 난수열 (xmur3 + mulberry32)
export function seededRandom(seedStr) {
  let h = 1779033703 ^ seedStr.length
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = (() => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return (h ^= h >>> 16) >>> 0
  })()
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 한국 시간(KST) 기준 오늘 날짜. 누가 언제 접속해도 같은 날이면 같은 결과가 나오게 합니다.
export function todayKST() {
  const d = new Date(Date.now() + 9 * 60 * 60 * 1000)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  const week = ['일', '월', '화', '수', '목', '금', '토'][d.getUTCDay()]
  return { key: `${y}-${m}-${day}`, label: `${y}.${m}.${day} (${week})` }
}

// roll: 다시 뽑은 횟수. 0이면 그날 그 구단의 기본 운세(누가 봐도 같음), 1부터는 다른 운세가 나옵니다.
export function makeFortune(dateKey, teamId, players, roll = 0) {
  const rand = seededRandom(roll ? `${dateKey}|${teamId}|${roll}` : `${dateKey}|${teamId}`)
  const score = 55 + Math.floor(rand() * 46) // 55 ~ 100
  const level = LEVELS.find((l) => score >= l.min)
  // pos: 행운 선수 그림을 고르는 데 씁니다. (투수 → 던지는 자세, 야수 → 타격 자세)
  const list = [
    ...(players?.투수 ?? []).map((p) => ({ ...p, pos: '투수' })),
    ...(players?.야수 ?? []).map((p) => ({ ...p, pos: '야수' })),
  ]
  const lucky = list.length ? list[Math.floor(rand() * list.length)] : null
  const pool = MESSAGES[level.key]
  const message = pool[Math.floor(rand() * pool.length)]
  return {
    score,
    level: level.label,
    message,
    lucky,
    stats: STATS.map((st) => {
      const stars = 2 + Math.floor(rand() * 4) // 2 ~ 5개
      const lines = stars === 5 ? st.hi : stars >= 3 ? st.mid : st.lo
      return { name: st.name, hint: st.hint, stars, line: lines[Math.floor(rand() * lines.length)] }
    }),
  }
}
