import { useRef, useState } from 'react'
import { TEAMS } from './data'
import { QUESTIONS, RESULTS, rank } from './quizData'
import { useCardImage } from './Modal'

const BASE = import.meta.env.BASE_URL
const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]))
const TOTAL = QUESTIONS.length

export default function Quiz() {
  // step: -1 = 시작 화면, 0..TOTAL-1 = 질문, TOTAL = 결과
  const [step, setStep] = useState(-1)
  const [answers, setAnswers] = useState([])
  const cardRef = useRef(null)

  const choose = (trait) => {
    setAnswers((prev) => [...prev.slice(0, step), trait])
    setStep(step + 1)
  }

  const restart = () => {
    setAnswers([])
    setStep(-1)
  }

  const { busy, save, imageDialog } = useCardImage(cardRef, 'baseball-fan-type.png', '나와 어울리는 야구 구단')

  if (step === -1) {
    return (
      <div className="quiz-box">
        <p className="quiz-lead">
          질문 {TOTAL}개로 알아보는
          <br />
          <strong>나와 어울리는 KBO 구단</strong>
        </p>
        <div className="quiz-shirts" aria-hidden="true">
          <img src={`${BASE}quiz-thumb.png`} alt="" draggable="false" />
        </div>
        <button className="primary quiz-start" onClick={() => setStep(0)}>
          테스트 시작하기
        </button>
        <p className="quiz-fine">재미로 보는 테스트예요. 응원하는 팀과는 달라도 괜찮아요.</p>
      </div>
    )
  }

  if (step < TOTAL) {
    const q = QUESTIONS[step]
    return (
      <div className="quiz-box">
        <div className="quiz-progress" aria-label={`${step + 1} / ${TOTAL}`}>
          <span style={{ width: `${((step + 1) / TOTAL) * 100}%` }} />
        </div>
        <div className="quiz-count">
          {step + 1} / {TOTAL}
        </div>
        <h2 className="quiz-q">{q.q}</h2>
        <div className="quiz-options">
          {q.options.map((o) => (
            <button key={o.text} onClick={() => choose(o.trait)}>
              {o.text}
            </button>
          ))}
        </div>
        {step > 0 && (
          <button className="quiz-prev" onClick={() => setStep(step - 1)}>
            ← 이전 질문
          </button>
        )}
      </div>
    )
  }

  const ranked = rank(answers)
  const top = teamById[ranked[0].id]
  const second = teamById[ranked[1].id]
  const res = RESULTS[top.id]

  return (
    <>
      <div className="card quiz-result" ref={cardRef} style={{ '--tc': top.color }}>
        <div className="card-title">MY BASEBALL TYPE</div>
        <div className="quiz-result-body">
          <div className="quiz-result-label">나와 어울리는 구단은</div>
          <div className="quiz-result-team">{top.name}</div>
          <div className="quiz-result-shirt">
            <img src={`${BASE}shirts/${top.id}.png`} alt="" draggable="false" />
          </div>
          <div className="quiz-result-tagline">{res.tagline}</div>
          <p className="quiz-result-desc">{res.desc}</p>
          <div className="quiz-result-tags">
            {res.tags.map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </div>
          <div className="quiz-result-second">
            궁합 2위 <strong>{second.name}</strong>
          </div>
        </div>
      </div>

      <div className="actions">
        <button className="primary" onClick={save} disabled={busy}>
          {busy ? '만드는 중...' : '결과 이미지로 저장 / 공유'}
        </button>
        <button className="ghost" onClick={restart}>
          다시 하기
        </button>
      </div>
      <p className="quiz-fine">재미로 보는 테스트이며, 실제 구단의 성향과는 무관해요.</p>
      {imageDialog}
    </>
  )
}
