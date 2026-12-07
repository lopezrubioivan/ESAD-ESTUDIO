import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Save,
  Send,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { calculateTestStats } from '../lib/scoring';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function ExamRunner({
  exam,
  questions,
  initialAttempt,
  onSaveDraft,
  onSubmitExam,
  onBack,
}) {
  const [testAnswers, setTestAnswers] = useState(initialAttempt?.test_answers || {});
  const [dev1Answer, setDev1Answer] = useState(initialAttempt?.dev1_answer || '');
  const [dev2Answer, setDev2Answer] = useState(initialAttempt?.dev2_answer || '');
  const [activePart, setActivePart] = useState('test'); // 'test' | 'dev'
  const [showFragmentMobile, setShowFragmentMobile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const answeredCount = useMemo(
    () =>
      questions.filter((q) => {
        const v = testAnswers[String(q.position)];
        return v !== undefined && v !== null && v !== '';
      }).length,
    [questions, testAnswers]
  );

  // Auto-save every 30s when changes exist
  useEffect(() => {
    const timer = setInterval(() => {
      handleDraftSave(true);
    }, 30000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testAnswers, dev1Answer, dev2Answer]);

  function handleSelectOption(position, optionIndex) {
    const key = String(position);
    setTestAnswers((prev) => {
      if (prev[key] === optionIndex) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: optionIndex };
    });
  }

  async function handleDraftSave(silent = false) {
    if (!silent) setSaving(true);
    setError('');
    try {
      await onSaveDraft({
        test_answers: testAnswers,
        dev1_answer: dev1Answer,
        dev2_answer: dev2Answer,
      });
      setLastSaved(new Date());
    } catch (err) {
      if (!silent) setError(err.message || 'No se pudo guardar el borrador.');
    } finally {
      if (!silent) setSaving(false);
    }
  }

  async function handleConfirmSubmit() {
    setSubmitting(true);
    setError('');
    try {
      const stats = calculateTestStats(questions, testAnswers);
      await onSubmitExam({
        test_answers: testAnswers,
        dev1_answer: dev1Answer,
        dev2_answer: dev2Answer,
        test_hits: stats.hits,
        test_errors: stats.errors,
        test_blanks: stats.blanks,
        test_score: stats.score,
      });
    } catch (err) {
      setError(err.message || 'No se pudo entregar el simulacro.');
      setSubmitting(false);
      setConfirmOpen(false);
    }
  }

  const isPendingFragment = exam.fragment_text?.includes(
    '[FRAGMENTO AUTORIZADO PENDIENTE DE AÑADIR]'
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Barra superior del examen */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#D0D5D2] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 border border-[#D0D5D2] px-3 py-1.5 text-xs font-medium text-[#4E4B66] transition hover:border-[#212121] hover:text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver
          </button>
          <div>
            <h1 className="font-display text-2xl leading-none text-black sm:text-3xl">
              {exam.title}
            </h1>
            <p className="mt-1 text-xs text-[#4E4B66]">
              Test: <strong>{answeredCount}/40</strong> respondidas ·{' '}
              {lastSaved
                ? `Guardado a las ${lastSaved.toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : 'Borrador automático cada 30s'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleDraftSave(false)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 border border-[#D0D5D2] bg-white px-3 py-2 text-xs font-semibold text-[#212121] transition hover:border-[#212121] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Guardando...' : 'Guardar borrador'}
          </button>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 bg-[#0056A7] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#004486]"
          >
            <Send className="h-3.5 w-3.5" />
            Entregar simulacro
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 border border-[#CF2E2E]/40 bg-[#CF2E2E]/5 p-3 text-xs text-[#CF2E2E]">
          {error}
        </div>
      )}

      {/* Layout principal: Fragmento a la izquierda (sticky en desktop) + Preguntas a la derecha */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Fragmento dramático */}
        <aside className="lg:col-span-5">
          <div className="border border-[#D0D5D2] bg-[#F4F4F4] lg:sticky lg:top-20">
            <button
              type="button"
              onClick={() => setShowFragmentMobile((v) => !v)}
              className="flex w-full items-center justify-between border-b border-[#D0D5D2] bg-white px-4 py-3 text-left lg:cursor-default"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#0056A7]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0056A7]">
                    Fragmento dramático
                  </p>
                  <p className="text-xs font-medium text-[#212121]">
                    {exam.fragment_author} — <em>{exam.fragment_work}</em>
                  </p>
                </div>
              </div>
              <span className="lg:hidden text-[#4E4B66]">
                {showFragmentMobile ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </button>

            <div className={`${showFragmentMobile ? 'block' : 'hidden'} lg:block`}>
              <div className="border-b border-[#EBEBEB] bg-[#F4F4F4] px-4 py-2 text-[11px] text-[#4E4B66]">
                <p>{exam.fragment_act_scene}</p>
                {exam.fragment_edition && (
                  <p className="text-[#858585]">{exam.fragment_edition}</p>
                )}
              </div>

              <div className="max-h-[65vh] overflow-y-auto px-5 py-4">
                {isPendingFragment ? (
                  <div className="border border-dashed border-[#CF2E2E]/50 bg-white p-4 text-xs text-[#CF2E2E]">
                    <strong>[FRAGMENTO AUTORIZADO PENDIENTE DE AÑADIR]</strong>
                    <p className="mt-1 text-[#4E4B66]">
                      La profesora añadirá el fragmento literal autorizado próximamente. Puedes
                      completar igualmente las 40 preguntas tipo test y el comentario guiado.
                    </p>
                  </div>
                ) : (
                  <pre className="font-reading whitespace-pre-wrap text-[14px] leading-relaxed text-[#212121]">
                    {exam.fragment_text}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Área de respuestas */}
        <section className="lg:col-span-7">
          {/* Selector de parte */}
          <div className="mb-5 flex border-b border-[#D0D5D2]">
            <button
              type="button"
              onClick={() => setActivePart('test')}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                activePart === 'test'
                  ? 'border-b-2 border-[#0056A7] text-[#0056A7]'
                  : 'text-[#858585] hover:text-[#212121]'
              }`}
            >
              Parte A · Test ({answeredCount}/40) · 40 pts
            </button>
            <button
              type="button"
              onClick={() => setActivePart('dev')}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                activePart === 'dev'
                  ? 'border-b-2 border-[#0056A7] text-[#0056A7]'
                  : 'text-[#858585] hover:text-[#212121]'
              }`}
            >
              Parte B · Comentario (2 preguntas) · 60 pts
            </button>
          </div>

          {activePart === 'test' ? (
            <div className="space-y-4">
              {/* Navegador rápido 1..40 */}
              <div className="border border-[#EBEBEB] bg-[#F4F4F4] p-3">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[#4E4B66]">
                  Mapa de preguntas (clic en una opción marcada para dejarla en blanco)
                </p>
                <div className="flex flex-wrap gap-1">
                  {questions.map((q) => {
                    const isAnswered =
                      testAnswers[String(q.position)] !== undefined &&
                      testAnswers[String(q.position)] !== null;
                    return (
                      <a
                        key={q.position}
                        href={`#q-${q.position}`}
                        className={`flex h-6 w-6 items-center justify-center text-[11px] font-semibold transition ${
                          isAnswered
                            ? 'bg-[#0056A7] text-white'
                            : 'border border-[#D0D5D2] bg-white text-[#4E4B66] hover:border-[#212121]'
                        }`}
                      >
                        {q.position}
                      </a>
                    );
                  })}
                </div>
              </div>

              {questions.map((q) => {
                const chosen = testAnswers[String(q.position)];
                return (
                  <div
                    key={q.position}
                    id={`q-${q.position}`}
                    className="scroll-mt-24 border border-[#D0D5D2] bg-white p-4 sm:p-5"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-display text-xl text-[#0056A7]">
                        Pregunta {q.position}
                      </span>
                      <span className="text-[11px] text-[#858585]">{q.syllabus_ref}</span>
                    </div>

                    <p className="mb-3 text-sm font-medium leading-relaxed text-[#212121]">
                      {q.statement}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((opt, idx) => {
                        const selected = chosen === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectOption(q.position, idx)}
                            className={`flex w-full items-start gap-3 border p-3 text-left text-sm transition ${
                              selected
                                ? 'border-[#0056A7] bg-[#0056A7]/5 text-black'
                                : 'border-[#EBEBEB] bg-white text-[#212121] hover:border-[#D0D5D2] hover:bg-[#F4F4F4]'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-xs font-bold ${
                                selected
                                  ? 'bg-[#0056A7] text-white'
                                  : 'border border-[#D0D5D2] text-[#4E4B66]'
                              }`}
                            >
                              {OPTION_LETTERS[idx]}
                            </span>
                            <span className="leading-snug">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActivePart('dev')}
                  className="bg-[#212121] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-black"
                >
                  Continuar a Parte B (Comentario) →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border border-[#D0D5D2] bg-[#F4F4F4] p-4 text-xs text-[#4E4B66]">
                <strong>Indicaciones oficiales:</strong> Evita el resumen argumental; analiza y
                justifica con conceptos del género dramático. Cada pregunta vale{' '}
                <strong>30 puntos</strong> y cada falta de ortografía penaliza{' '}
                <strong>−0,2 puntos</strong>.
              </div>

              {/* Pregunta de desarrollo 1 */}
              <div className="border border-[#D0D5D2] bg-white p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-display text-2xl text-black">
                    Pregunta de Desarrollo 1 · Contenido
                  </span>
                  <span className="text-xs font-semibold text-[#0056A7]">30 puntos</span>
                </div>
                <p className="mb-3 text-sm leading-relaxed text-[#212121]">
                  {exam.dev_q1_prompt}
                </p>
                <textarea
                  rows={10}
                  value={dev1Answer}
                  onChange={(e) => setDev1Answer(e.target.value)}
                  placeholder="Redacta aquí tu análisis de contenido..."
                  className="font-reading w-full border border-[#D0D5D2] bg-white p-3.5 text-sm leading-relaxed outline-none focus:border-[#0056A7]"
                />
                <p className="mt-1.5 text-right text-[11px] text-[#858585]">
                  {dev1Answer.trim() ? dev1Answer.trim().split(/\s+/).length : 0} palabras
                </p>
              </div>

              {/* Pregunta de desarrollo 2 */}
              <div className="border border-[#D0D5D2] bg-white p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-display text-2xl text-black">
                    Pregunta de Desarrollo 2 · Forma y Contexto
                  </span>
                  <span className="text-xs font-semibold text-[#0056A7]">30 puntos</span>
                </div>
                <p className="mb-3 text-sm leading-relaxed text-[#212121]">
                  {exam.dev_q2_prompt}
                </p>
                <textarea
                  rows={10}
                  value={dev2Answer}
                  onChange={(e) => setDev2Answer(e.target.value)}
                  placeholder="Redacta aquí tu análisis formal, estilístico y contextual..."
                  className="font-reading w-full border border-[#D0D5D2] bg-white p-3.5 text-sm leading-relaxed outline-none focus:border-[#0056A7]"
                />
                <p className="mt-1.5 text-right text-[11px] text-[#858585]">
                  {dev2Answer.trim() ? dev2Answer.trim().split(/\s+/).length : 0} palabras
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActivePart('test')}
                  className="border border-[#D0D5D2] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#212121] hover:border-[#212121]"
                >
                  ← Revisar Test
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-2 bg-[#0056A7] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#004486]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Entregar simulacro
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modal de confirmación de entrega */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border border-[#D0D5D2] bg-white p-6">
            <div className="mb-3 flex items-center gap-2 text-[#0056A7]">
              <AlertTriangle className="h-5 w-5" />
              <h2 className="font-display text-2xl text-black">Confirmar entrega</h2>
            </div>
            <p className="text-sm text-[#4E4B66]">
              Una vez entregado el simulacro, el test se corregirá automáticamente y tus respuestas
              de desarrollo quedarán enviadas a la profesora para su calificación.
            </p>
            <ul className="my-4 space-y-1.5 border border-[#EBEBEB] bg-[#F4F4F4] p-3 text-xs text-[#212121]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0056A7]" />
                Test respondidas: <strong>{answeredCount} / 40</strong> ({40 - answeredCount} en
                blanco, sin penalización)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0056A7]" />
                Desarrollo 1: <strong>{dev1Answer.trim() ? 'Redactada' : 'Vacía'}</strong>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0056A7]" />
                Desarrollo 2: <strong>{dev2Answer.trim() ? 'Redactada' : 'Vacía'}</strong>
              </li>
            </ul>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
                className="border border-[#D0D5D2] px-4 py-2 text-xs font-semibold text-[#4E4B66] hover:border-[#212121]"
              >
                Seguir revisando
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={submitting}
                className="bg-[#0056A7] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#004486] disabled:opacity-50"
              >
                {submitting ? 'Entregando...' : 'Sí, entregar ahora'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
