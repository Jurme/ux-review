"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  RotateCcw,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { ComparisonPair } from "@/components/knowledge/card-visuals"
import {
  KNOWLEDGE_CATEGORY_MAP,
  type KnowledgeCard,
} from "@/lib/knowledge-cards"
import { tap } from "@/lib/presentation"
import { cn } from "@/lib/utils"

export type SavedQuizResult = {
  selected?: number
  correct: boolean
  score?: number
  total?: number
  answers?: number[]
}

const QUESTION_TYPE_LABEL = {
  concept: "Concept check",
  scenario: "Scenario",
  practical: "Practical UX",
} as const

export function passThreshold(total: number) {
  return Math.max(1, Math.ceil(total * 0.75))
}

export function KnowledgeLessonModal({
  card,
  quizState,
  onCompleteQuiz,
  onClose,
}: {
  card: KnowledgeCard
  quizState?: SavedQuizResult
  onCompleteQuiz: (score: number, total: number, passed: boolean, answers: number[]) => void
  onClose: () => void
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const lessonCount = card.lessons.length
  const quizStep = lessonCount + 1
  const resultsStep = lessonCount + 2
  const quizTotal = card.quiz.length

  const [step, setStep] = useState<number>(0)
  const [questionIndex, setQuestionIndex] = useState<number>(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => {
    if (quizState?.answers && quizState.answers.length === quizTotal) {
      return quizState.answers
    }
    return Array.from({ length: quizTotal }, () => null)
  })
  const [checkedMap, setCheckedMap] = useState<boolean[]>(() => {
    if (quizState?.answers && quizState.answers.length === quizTotal) {
      return Array.from({ length: quizTotal }, () => true)
    }
    return Array.from({ length: quizTotal }, () => false)
  })
  const [submittedResults, setSubmittedResults] = useState<boolean>(
    Boolean(quizState?.answers && quizState.answers.length === quizTotal),
  )

  const cat = KNOWLEDGE_CATEGORY_MAP[card.category]

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [step, questionIndex])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  async function copyTakeaway() {
    try {
      await navigator.clipboard.writeText(`${card.title}: ${card.takeaway}`)
      toast.success("Takeaway copied.")
    } catch {
      toast.error("Could not copy the takeaway.")
    }
  }

  function selectOption(optionIndex: number) {
    if (checkedMap[questionIndex]) return
    setAnswers((prev) => prev.map((val, idx) => (idx === questionIndex ? optionIndex : val)))
  }

  function checkCurrentAnswer() {
    const picked = answers[questionIndex]
    if (picked === null || picked === undefined) return
    setCheckedMap((prev) => prev.map((val, idx) => (idx === questionIndex ? true : val)))
  }

  function finishQuiz() {
    const normalized = answers.map((val) => val ?? -1)
    const finalScore = card.quiz.reduce(
      (sum, q, idx) => sum + (normalized[idx] === q.correctIndex ? 1 : 0),
      0,
    )
    const passed = finalScore >= passThreshold(quizTotal)
    setSubmittedResults(true)
    onCompleteQuiz(finalScore, quizTotal, passed, normalized)
    setStep(resultsStep)
  }

  function retryQuiz() {
    setAnswers(Array.from({ length: quizTotal }, () => null))
    setCheckedMap(Array.from({ length: quizTotal }, () => false))
    setSubmittedResults(false)
    setQuestionIndex(0)
    setStep(quizStep)
  }

  function goPrev() {
    if (step === 0) return
    if (step === quizStep && questionIndex > 0) {
      setQuestionIndex((idx) => idx - 1)
      return
    }
    if (step === resultsStep) {
      setQuestionIndex(quizTotal - 1)
      setStep(quizStep)
      return
    }
    setStep((s) => Math.max(0, s - 1))
  }

  function goNext() {
    if (step >= resultsStep) return
    if (step < lessonCount) {
      setStep((s) => s + 1)
      return
    }
    if (step === lessonCount) {
      setQuestionIndex(0)
      setStep(quizStep)
      return
    }
    if (step === quizStep) {
      if (!checkedMap[questionIndex]) return
      if (questionIndex < quizTotal - 1) {
        setQuestionIndex((idx) => idx + 1)
      } else if (submittedResults) {
        setStep(resultsStep)
      } else {
        finishQuiz()
      }
    }
  }

  const totalSteps = resultsStep + 1
  const currentProgressStep =
    step === resultsStep
      ? totalSteps
      : step === quizStep
        ? lessonCount + 1 + (questionIndex + 1) / (quizTotal + 1)
        : step + 1
  const progressPct = Math.min(100, Math.round((currentProgressStep / totalSteps) * 100))

  const progressLabel =
    step === 0
      ? "Introduction"
      : step <= lessonCount
        ? `${step} of ${lessonCount}`
        : step === quizStep
          ? `Quiz · ${questionIndex + 1} of ${quizTotal}`
          : "Results"

  const isPrevDisabled = step === 0
  const isNextDisabled =
    step === resultsStep || (step === quizStep && !checkedMap[questionIndex])

  const nextLabel =
    step === 0
      ? "Start lessons"
      : step === lessonCount
        ? "Start quiz"
        : step === quizStep && questionIndex === quizTotal - 1
          ? "View results"
          : "Next"

  const currentLesson = step >= 1 && step <= lessonCount ? card.lessons[step - 1] : null
  const currentQuestion = step === quizStep ? card.quiz[questionIndex] : null
  const currentSelected = answers[questionIndex]
  const currentChecked = checkedMap[questionIndex]
  const currentCorrect =
    currentQuestion !== null && currentChecked && currentSelected === currentQuestion.correctIndex

  const score = card.quiz.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0,
  )
  const scorePercent = Math.round((score / quizTotal) * 100)
  const neededToPass = passThreshold(quizTotal)
  const passed = score >= neededToPass

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto px-4 py-6 sm:px-8">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        className="relative mx-auto flex min-h-full w-full max-w-[780px] items-center"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="knowledge-card-title"
          className="relative flex max-h-[calc(100dvh-3rem)] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(0,0,0,0.18)]"
        >
          {/* Fixed module header — main title stays anchored throughout every lesson and quiz */}
          <div className="relative shrink-0 border-b border-[#EBEBEB] bg-white px-6 pt-5 pb-4 sm:px-8 sm:pt-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[12px] text-[#717171]">
                  {cat.label} · {card.code} · {card.readMinutes} min · {lessonCount}{" "}
                  {lessonCount === 1 ? "lesson" : "lessons"} · {quizTotal}-question quiz
                </p>
                <h2
                  id="knowledge-card-title"
                  className="mt-1 text-[22px] font-semibold tracking-tight text-[#222] sm:text-[25px]"
                >
                  {card.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7]",
                  tap,
                )}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#EBEBEB]" aria-hidden>
              <div
                className="h-full transition-[width] duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: cat.accent }}
              />
            </div>
          </div>

          {/* Scrollable focused step body */}
          <div
            ref={scrollRef}
            className="workspace-scroll min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-7"
          >
            {step === 0 ? (
              <div>
                <p className="text-[15px] leading-6 text-[#717171]">{card.summary}</p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#222]">What it is</h3>
                    <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">{card.definition}</p>
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#222]">Why it matters</h3>
                    <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">{card.whyItMatters}</p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#EBEBEB] pt-6">
                  <h3 className="text-[14px] font-semibold text-[#222]">In practice</h3>
                  <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">{card.example}</p>
                </div>

                <div className="mt-6 border-t border-[#EBEBEB] pt-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-[#222]">
                      What you’ll learn ({lessonCount})
                    </h3>
                    <span className="text-[12px] text-[#717171]">Select any item to jump in</span>
                  </div>
                  <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                    {card.lessons.map((lesson, idx) => (
                      <li key={lesson.title}>
                        <button
                          type="button"
                          onClick={() => setStep(idx + 1)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7]/60 px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-[#F7F7F7]",
                            tap,
                          )}
                        >
                          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-semibold text-[#222] shadow-[0_1px_2px_rgba(0,0,0,0.06)] tabular-nums">
                            {idx + 1}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#222]">
                            {lesson.title.replace(/^\d+\.\s*/, "")}
                          </span>
                          <ArrowRight className="size-3.5 shrink-0 text-[#717171]" aria-hidden />
                        </button>
                      </li>
                    ))}
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setQuestionIndex(0)
                          setStep(quizStep)
                        }}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7]/60 px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-[#F7F7F7]",
                          tap,
                        )}
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-semibold text-[#222] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                          Q
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#222]">
                          Knowledge quiz ({quizTotal} questions)
                        </span>
                        <ArrowRight className="size-3.5 shrink-0 text-[#717171]" aria-hidden />
                      </button>
                    </li>
                  </ol>
                </div>

                <div className="mt-6 border-t border-[#EBEBEB] pt-6">
                  <h3 className="text-[14px] font-semibold text-[#222]">Good vs. bad UX</h3>
                  <div className="mt-3">
                    <ComparisonPair card={card} />
                  </div>
                </div>

                <div className="mt-6 grid gap-6 border-t border-[#EBEBEB] pt-6 sm:grid-cols-2">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#222]">Common mistakes</h3>
                    <ul className="mt-2.5 space-y-2 text-[13px] leading-5 text-[#717171]">
                      {card.commonMistakes.map((mistake) => (
                        <li key={mistake} className="flex items-start gap-2">
                          <X className="mt-0.5 size-3.5 shrink-0 text-[#C2410C]" aria-hidden />
                          <span>{mistake}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#222]">Review checklist</h3>
                    <ul className="mt-2.5 space-y-2 text-[13px] leading-5 text-[#222]">
                      {card.checklist.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-[#008A5B]" aria-hidden />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F7F7] px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-medium text-[#717171]">Key takeaway</p>
                    <p className="mt-0.5 text-[14px] font-medium text-[#222]">{card.takeaway}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyTakeaway()}
                    className={cn("btn btn-sm inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap", tap)}
                  >
                    <Copy className="size-3.5" aria-hidden />
                    Copy takeaway
                  </button>
                </div>
              </div>
            ) : currentLesson ? (
              <div>
                <p className="text-[12px] font-medium text-[#717171] tabular-nums">
                  {card.lessonGroupLabel} {step} of {lessonCount}
                </p>
                <h3 className="mt-1.5 text-[22px] font-semibold tracking-tight text-[#222]">
                  {currentLesson.title}
                </h3>

                <div className="mt-5">
                  <h4 className="text-[14px] font-semibold text-[#222]">Explanation</h4>
                  <p className="mt-1.5 text-[15px] leading-6.5 text-[#717171]">
                    {currentLesson.explanation}
                  </p>
                </div>

                <div className="mt-6 grid gap-5 border-t border-[#EBEBEB] pt-5 sm:grid-cols-2">
                  <div>
                    <h4 className="text-[14px] font-semibold text-[#222]">Why it matters</h4>
                    <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">
                      {currentLesson.whyItMatters}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-[14px] font-semibold text-[#222]">Real-world example</h4>
                    <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">
                      {currentLesson.realWorldExample}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#EBEBEB] pt-5">
                  <h4 className="text-[14px] font-semibold text-[#222]">Good vs. bad UX</h4>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] p-4">
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#C2410C]">
                        <X className="size-3.5 shrink-0" aria-hidden />
                        <span>Bad UX</span>
                      </div>
                      <p className="mt-2 text-[13px] leading-5.5 text-[#222]">
                        {currentLesson.badExample}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] p-4">
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#008A5B]">
                        <Check className="size-3.5 shrink-0" aria-hidden />
                        <span>Good UX</span>
                      </div>
                      <p className="mt-2 text-[13px] leading-5.5 text-[#222]">
                        {currentLesson.goodExample}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7]/70 p-4">
                  <h4 className="text-[13px] font-semibold text-[#222]">Practical application</h4>
                  <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">
                    {currentLesson.practicalApplication}
                  </p>
                </div>
              </div>
            ) : currentQuestion ? (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[12px] font-medium text-[#717171] tabular-nums">
                    Question {questionIndex + 1} of {quizTotal} ·{" "}
                    {QUESTION_TYPE_LABEL[currentQuestion.type]}
                  </p>
                  <p className="text-[12px] text-[#717171]">
                    Score {neededToPass}/{quizTotal} to pass
                  </p>
                </div>

                <h3 className="mt-2 text-[19px] font-semibold leading-7 tracking-tight text-[#222]">
                  {currentQuestion.question}
                </h3>

                <div
                  className="mt-5 space-y-2.5"
                  role="radiogroup"
                  aria-label={currentQuestion.question}
                >
                  {currentQuestion.options.map((option, index) => {
                    const picked = currentSelected === index
                    const rightChoice = currentChecked && index === currentQuestion.correctIndex
                    const wrongChoice =
                      currentChecked && picked && index !== currentQuestion.correctIndex
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={picked}
                        onClick={() => selectOption(index)}
                        className={cn(
                          "flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[14px] leading-5 transition-colors duration-150",
                          rightChoice
                            ? "quiz-correct"
                            : wrongChoice
                              ? "quiz-wrong"
                              : picked
                                ? "border-[#222] bg-[#F7F7F7] font-medium text-[#222]"
                                : "border-[#EBEBEB] bg-white text-[#222] hover:bg-[#F7F7F7]",
                          tap,
                        )}
                      >
                        <span className="flex items-start gap-3">
                          <span className="mt-0.5 text-[12px] font-semibold text-[#717171] tabular-nums">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <span>{option}</span>
                        </span>
                        {rightChoice ? <Check className="mt-0.5 size-4 shrink-0" aria-hidden /> : null}
                        {wrongChoice ? <X className="mt-0.5 size-4 shrink-0" aria-hidden /> : null}
                      </button>
                    )
                  })}
                </div>

                {currentChecked ? (
                  <div className="mt-5 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] p-4">
                    <p
                      className={cn(
                        "text-[13px] font-semibold",
                        currentCorrect ? "text-[#008A5B]" : "text-[#C2410C]",
                      )}
                    >
                      {currentCorrect ? "Correct" : "Not quite"}
                    </p>
                    <p className="mt-1 text-[14px] leading-6 text-[#222]">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5">
                    <button
                      type="button"
                      disabled={currentSelected === null || currentSelected === undefined}
                      onClick={checkCurrentAnswer}
                      className={cn("btn btn-primary whitespace-nowrap", tap)}
                    >
                      Check answer
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7] p-5 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <p
                        className={cn(
                          "text-[13px] font-semibold",
                          passed ? "text-[#008A5B]" : "text-[#C2410C]",
                        )}
                      >
                        {passed ? "Module passed" : "Keep practicing"}
                      </p>
                      <h3 className="mt-1 text-[28px] font-semibold tracking-tight text-[#222] tabular-nums">
                        {score} of {quizTotal} correct ({scorePercent}%)
                      </h3>
                    </div>
                  </div>
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${scorePercent}%`,
                        backgroundColor: passed ? "#008A5B" : "#D97706",
                      }}
                    />
                  </div>
                  <p className="mt-3 text-[14px] leading-6 text-[#717171]">
                    {passed
                      ? score === quizTotal
                        ? `Perfect score across ${card.title}. You’re ready to apply every principle directly during design reviews.`
                        : `Solid work on ${card.title}. Review any missed explanations below before moving to the next card.`
                      : `You need at least ${neededToPass} of ${quizTotal} correct to pass. Revisit the explanations below and retry whenever you’re ready.`}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={retryQuiz}
                      className={cn("btn btn-sm inline-flex items-center gap-1.5 whitespace-nowrap", tap)}
                    >
                      <RotateCcw className="size-3.5" aria-hidden />
                      Retry quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className={cn("btn btn-sm whitespace-nowrap", tap)}
                    >
                      Review introduction
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className={cn("btn btn-primary btn-sm whitespace-nowrap", tap)}
                    >
                      Back to Knowledge
                    </button>
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="text-[14px] font-semibold text-[#222]">Answer review</h4>
                  <ol className="mt-3 space-y-3">
                    {card.quiz.map((q, idx) => {
                      const picked = answers[idx]
                      const right = picked === q.correctIndex
                      return (
                        <li
                          key={q.question}
                          className="rounded-xl border border-[#EBEBEB] bg-white p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-[13px] font-semibold leading-5 text-[#222]">
                              {idx + 1}. {q.question}
                            </p>
                            <span
                              className={cn(
                                "shrink-0 text-[12px] font-semibold",
                                right ? "text-[#008A5B]" : "text-[#C2410C]",
                              )}
                            >
                              {right ? "Correct" : "Missed"}
                            </span>
                          </div>
                          {!right && picked !== null && picked !== undefined && picked >= 0 ? (
                            <p className="mt-1.5 text-[12px] text-[#717171]">
                              Your answer:{" "}
                              <span className="text-[#222]">{q.options[picked]}</span>
                            </p>
                          ) : null}
                          <p className="mt-1 text-[12px] text-[#717171]">
                            Correct answer:{" "}
                            <span className="font-medium text-[#222]">
                              {q.options[q.correctIndex]}
                            </span>
                          </p>
                          <p className="mt-2 text-[13px] leading-5 text-[#717171]">
                            {q.explanation}
                          </p>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              </div>
            )}
          </div>

          {/* Pinned lesson navigation footer */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#EBEBEB] bg-white px-6 py-4 sm:px-8">
            <button
              type="button"
              disabled={isPrevDisabled}
              onClick={goPrev}
              className={cn(
                "btn btn-sm inline-flex items-center gap-1.5 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40",
                tap,
              )}
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              Previous
            </button>

            <span className="text-[12px] font-medium text-[#717171] tabular-nums">
              {progressLabel}
            </span>

            <button
              type="button"
              disabled={isNextDisabled}
              onClick={goNext}
              className={cn(
                "btn btn-sm inline-flex items-center gap-1.5 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40",
                step === 0 || step === lessonCount ? "btn-primary" : "",
                tap,
              )}
            >
              {nextLabel}
              <ArrowRight className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
