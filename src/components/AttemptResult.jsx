import { useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle, MinusCircle, Clock, BookOpen } from 'lucide-react';
import { formatScore, toScale10 } from '../lib/scoring';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function AttemptResult({ attempt, exam, questions, onBack }) {
  const [showRubric, setShowRubric] = useState(attempt.status === 'graded');
  const isGraded = attempt.status === 'graded';
  const passed = isGraded && Number(attempt.total_score) >= 50;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1.5 border border-[#D0D5D2] px-3 py-1.5 text-xs font-medium text-[#4E4B66] transition hover:border-[#212121] hover:text-black"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Volver
      </button>

      {/* Cabecera de resultados */}
      <div className="mb-8 border border-[#D0D5D2] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EBEBEB] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0056A7]">
              Resultado del simulacro
            </p>
            <h1 className="font-display mt-1 text-3xl text-black sm:text-4xl">{exam.title}</h1>
            <p className="mt-1 text-xs text-[#858585]">
              Entregado el{' '}
              {attempt.submitted_at
                ? new Date(attempt.submitted_at).toLocaleString('es-ES')
                : '—'}
            </p>
          </div>

          {isGraded ? (
            <div
              className={`border px-4 py-3 text-right ${
                passed
                  ? 'border-[#008000]/40 bg-[#008000]/5 text-[#008000]'
                  : 'border-[#CF2E2E]/40 bg-[#CF2E2E]/5 text-[#CF2E2E]'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider">
                {passed ? 'Superado (≥ 50 pts)' : 'No superado (< 50 pts)'}
              </p>
              <p className="font-display text-4xl leading-none">
                {formatScore(attempt.total_score)} / 100
              </p>
              <p className="mt-1 text-xs font-semibold">
                Escala oficial: {toScale10(attempt.total_score)} / 10
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 border border-[#0056A7]/30 bg-[#0056A7]/5 px-4 py-3 text-xs font-semibold text-[#0056A7]">
              <Clock className="h-4 w-4" />
              <span>Pendiente de corrección de desarrollo por la profesora</span>
            </div>
          )}
        </div>

        {/* Desglose numérico */}
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="border border-[#EBEBEB] bg-[#F4F4F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4E4B66]">
              Parte A · Test (máx. 40)
            </p>
            <p className="font-display mt-1 text-3xl text-black">
              {formatScore(attempt.test_score)} pts
            </p>
            <p className="mt-1 text-xs text-[#4E4B66]">
              <span className="font-semibold text-[#008000]">{attempt.test_hits} aciertos</span> ·{' '}
              <span className="font-semibold text-[#CF2E2E]">{attempt.test_errors} errores</span> ·{' '}
              <span>{attempt.test_blanks} en blanco</span>
            </p>
          </div>

          <div className="border border-[#EBEBEB] bg-[#F4F4F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4E4B66]">
              Desarrollo 1 · Contenido (máx. 30)
            </p>
            <p className="font-display mt-1 text-3xl text-black">
              {isGraded ? `${formatScore(attempt.dev1_score)} pts` : 'Pendiente'}
            </p>
            {isGraded && (
              <p className="mt-1 text-xs text-[#4E4B66]">
                Faltas ortografía: {attempt.dev1_spelling_faults || 0} (−
                {formatScore((attempt.dev1_spelling_faults || 0) * 0.2)} pts)
              </p>
            )}
          </div>

          <div className="border border-[#EBEBEB] bg-[#F4F4F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4E4B66]">
              Desarrollo 2 · Forma y Contexto (máx. 30)
            </p>
            <p className="font-display mt-1 text-3xl text-black">
              {isGraded ? `${formatScore(attempt.dev2_score)} pts` : 'Pendiente'}
            </p>
            {isGraded && (
              <p className="mt-1 text-xs text-[#4E4B66]">
                Faltas ortografía: {attempt.dev2_spelling_faults || 0} (−
                {formatScore((attempt.dev2_spelling_faults || 0) * 0.2)} pts)
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Respuestas de Desarrollo + Feedback + Rúbrica */}
      <div className="mb-10 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl text-black">Parte B · Comentario de Texto</h2>
          <button
            type="button"
            onClick={() => setShowRubric((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-[#D0D5D2] px-3 py-1.5 text-xs font-semibold text-[#0056A7] hover:border-[#0056A7]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {showRubric ? 'Ocultar rúbrica y modelo' : 'Ver rúbrica y respuesta orientativa'}
          </button>
        </div>

        {[
          {
            num: 1,
            prompt: exam.dev_q1_prompt,
            answer: attempt.dev1_answer,
            feedback: attempt.dev1_feedback,
            criteria: exam.dev_rubric?.q1_criteria || [],
            model: exam.dev_rubric?.q1_model_answer,
          },
          {
            num: 2,
            prompt: exam.dev_q2_prompt,
            answer: attempt.dev2_answer,
            feedback: attempt.dev2_feedback,
            criteria: exam.dev_rubric?.q2_criteria || [],
            model: exam.dev_rubric?.q2_model_answer,
          },
        ].map((item) => (
          <div key={item.num} className="border border-[#D0D5D2] bg-white p-5">
            <h3 className="font-display text-2xl text-black">
              Pregunta de Desarrollo {item.num}
            </h3>
            <p className="mt-1 text-sm text-[#4E4B66]">{item.prompt}</p>

            <div className="mt-4 border border-[#EBEBEB] bg-[#F4F4F4] p-4">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                Tu respuesta
              </p>
              <p className="font-reading whitespace-pre-wrap text-sm leading-relaxed text-[#212121]">
                {item.answer || '(Sin respuesta)'}
              </p>
            </div>

            {item.feedback && (
              <div className="mt-3 border border-[#0056A7]/30 bg-[#0056A7]/5 p-4">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#0056A7]">
                  Corrección de la profesora
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#212121]">
                  {item.feedback}
                </p>
              </div>
            )}

            {showRubric && (
              <div className="mt-3 border-t border-[#EBEBEB] pt-3 text-xs text-[#4E4B66]">
                {item.criteria.length > 0 && (
                  <div className="mb-2">
                    <p className="font-semibold text-[#212121]">Criterios de evaluación:</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {item.criteria.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {item.model && (
                  <div className="mt-2 bg-[#F4F4F4] p-3">
                    <p className="font-semibold text-[#212121]">Respuesta modelo orientativa:</p>
                    <p className="font-reading mt-1 leading-relaxed">{item.model}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Revisión de las 40 preguntas tipo test */}
      <div>
        <h2 className="font-display mb-4 text-3xl text-black">
          Parte A · Revisión de las 40 preguntas tipo test
        </h2>
        <div className="space-y-4">
          {questions.map((q) => {
            const chosen = attempt.test_answers?.[String(q.position)];
            const isBlank = chosen === undefined || chosen === null || chosen === '';
            const isCorrect = !isBlank && Number(chosen) === Number(q.correct_index);

            return (
              <div
                key={q.position}
                className={`border bg-white p-4 sm:p-5 ${
                  isBlank
                    ? 'border-[#D0D5D2]'
                    : isCorrect
                    ? 'border-[#008000]/50'
                    : 'border-[#CF2E2E]/50'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xl text-black">Pregunta {q.position}</span>
                    {isBlank ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#858585]">
                        <MinusCircle className="h-3.5 w-3.5" /> En blanco (0)
                      </span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#008000]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Acierto (+1)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#CF2E2E]">
                        <XCircle className="h-3.5 w-3.5" /> Error (−0,5)
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#858585]">{q.syllabus_ref}</span>
                </div>

                <p className="mb-3 text-sm font-medium text-[#212121]">{q.statement}</p>

                <div className="space-y-1.5">
                  {q.options.map((opt, idx) => {
                    const isRight = idx === Number(q.correct_index);
                    const isUserChoice = !isBlank && idx === Number(chosen);
                    return (
                      <div
                        key={idx}
                        className={`flex items-start gap-2.5 border px-3 py-2 text-xs ${
                          isRight
                            ? 'border-[#008000] bg-[#008000]/5 font-medium text-[#008000]'
                            : isUserChoice
                            ? 'border-[#CF2E2E] bg-[#CF2E2E]/5 text-[#CF2E2E]'
                            : 'border-[#EBEBEB] text-[#4E4B66]'
                        }`}
                      >
                        <span className="font-bold">{OPTION_LETTERS[idx]}.</span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 bg-[#F4F4F4] p-3 text-xs text-[#4E4B66]">
                  <p>
                    <strong className="text-[#212121]">Explicación: </strong>
                    {q.explanation_correct}
                  </p>
                  {!isCorrect && !isBlank && (
                    <p className="mt-1 text-[#CF2E2E]">{q.explanation_incorrect}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
