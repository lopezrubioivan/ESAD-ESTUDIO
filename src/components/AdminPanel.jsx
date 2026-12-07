import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Edit3, RefreshCw, ArrowLeft, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  calculateDevNetScore,
  calculateTotalScore,
  formatScore,
  toScale10,
} from '../lib/scoring';

export default function AdminPanel({ examsById }) {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('submitted'); // 'all' | 'submitted' | 'graded'
  const [selected, setSelected] = useState(null);

  // Grading form state
  const [dev1Raw, setDev1Raw] = useState('');
  const [dev1Faults, setDev1Faults] = useState(0);
  const [dev1Feedback, setDev1Feedback] = useState('');
  const [dev2Raw, setDev2Raw] = useState('');
  const [dev2Faults, setDev2Faults] = useState(0);
  const [dev2Feedback, setDev2Feedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function loadAllAttempts() {
    setLoading(true);
    setError('');
    const { data, error: fetchErr } = await supabase
      .from('exam_attempts')
      .select('*, profiles:user_id (display_name, email)')
      .order('submitted_at', { ascending: false, nullsFirst: false })
      .order('updated_at', { ascending: false });

    if (fetchErr) {
      setError(fetchErr.message);
    } else {
      setAttempts(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAllAttempts();
  }, []);

  function openGrading(att) {
    setSelected(att);
    setSuccessMsg('');
    setError('');
    const f1 = att.dev1_spelling_faults || 0;
    const f2 = att.dev2_spelling_faults || 0;
    setDev1Faults(f1);
    setDev2Faults(f2);
    setDev1Raw(
      att.dev1_score !== null && att.dev1_score !== undefined
        ? String(Math.min(30, Number(att.dev1_score) + f1 * 0.2))
        : ''
    );
    setDev2Raw(
      att.dev2_score !== null && att.dev2_score !== undefined
        ? String(Math.min(30, Number(att.dev2_score) + f2 * 0.2))
        : ''
    );
    setDev1Feedback(att.dev1_feedback || '');
    setDev2Feedback(att.dev2_feedback || '');
  }

  const dev1Net = useMemo(
    () => calculateDevNetScore(dev1Raw, dev1Faults),
    [dev1Raw, dev1Faults]
  );
  const dev2Net = useMemo(
    () => calculateDevNetScore(dev2Raw, dev2Faults),
    [dev2Raw, dev2Faults]
  );
  const totalPreview = useMemo(
    () => (selected ? calculateTotalScore(selected.test_score, dev1Net, dev2Net) : 0),
    [selected, dev1Net, dev2Net]
  );

  async function handleSaveGrade(e) {
    e.preventDefault();
    if (!selected) return;
    if (dev1Net === null || dev2Net === null) {
      setError('Introduce las puntuaciones base (0–30) de ambas preguntas de desarrollo.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccessMsg('');

    const payload = {
      status: 'graded',
      dev1_score: dev1Net,
      dev1_spelling_faults: Number(dev1Faults || 0),
      dev1_feedback: dev1Feedback.trim(),
      dev2_score: dev2Net,
      dev2_spelling_faults: Number(dev2Faults || 0),
      dev2_feedback: dev2Feedback.trim(),
      total_score: totalPreview,
      graded_at: new Date().toISOString(),
    };

    const { data, error: updErr } = await supabase
      .from('exam_attempts')
      .update(payload)
      .eq('id', selected.id)
      .select('*, profiles:user_id (display_name, email)')
      .single();

    setSaving(false);
    if (updErr) {
      setError(updErr.message);
      return;
    }

    setAttempts((prev) => prev.map((a) => (a.id === data.id ? data : a)));
    setSelected(data);
    setSuccessMsg('Calificación guardada correctamente.');
  }

  const counts = useMemo(
    () => ({
      submitted: attempts.filter((a) => a.status === 'submitted').length,
      graded: attempts.filter((a) => a.status === 'graded').length,
      all: attempts.filter((a) => a.status !== 'in_progress').length,
    }),
    [attempts]
  );

  const visibleAttempts = useMemo(() => {
    return attempts.filter((a) => {
      if (a.status === 'in_progress') return false;
      if (filter === 'all') return true;
      return a.status === filter;
    });
  }, [attempts, filter]);

  if (selected) {
    const exam = examsById[selected.exam_id];
    const studentName = selected.profiles?.display_name || 'Alumno/a';
    const studentEmail = selected.profiles?.email || '';

    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="mb-6 inline-flex items-center gap-1.5 border border-[#D0D5D2] px-3 py-1.5 text-xs font-medium text-[#4E4B66] hover:border-[#212121] hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al listado de entregas
        </button>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#D0D5D2] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0056A7]">
              Corrección de simulacro
            </p>
            <h1 className="font-display text-3xl text-black">{exam?.title || selected.exam_id}</h1>
            <p className="mt-1 text-xs text-[#4E4B66]">
              <strong>{studentName}</strong> ({studentEmail}) · Entregado:{' '}
              {selected.submitted_at
                ? new Date(selected.submitted_at).toLocaleString('es-ES')
                : '—'}
            </p>
          </div>

          <div className="border border-[#D0D5D2] bg-[#F4F4F4] px-4 py-2.5 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4E4B66]">
              Total provisional
            </p>
            <p
              className={`font-display text-3xl leading-none ${
                totalPreview >= 50 ? 'text-[#008000]' : 'text-[#CF2E2E]'
              }`}
            >
              {formatScore(totalPreview)} / 100 ({toScale10(totalPreview)})
            </p>
            <p className="mt-0.5 text-[11px] text-[#4E4B66]">
              Test: {formatScore(selected.test_score)}/40 ({selected.test_hits}A /{' '}
              {selected.test_errors}E / {selected.test_blanks}B)
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 border border-[#CF2E2E]/40 bg-[#CF2E2E]/5 p-3 text-xs text-[#CF2E2E]">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 border border-[#008000]/40 bg-[#008000]/5 p-3 text-xs text-[#008000]">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSaveGrade} className="space-y-6">
          {[
            {
              num: 1,
              title: 'Pregunta de Desarrollo 1 · Contenido (máx. 30 pts)',
              prompt: exam?.dev_q1_prompt,
              answer: selected.dev1_answer,
              criteria: exam?.dev_rubric?.q1_criteria || [],
              model: exam?.dev_rubric?.q1_model_answer,
              raw: dev1Raw,
              setRaw: setDev1Raw,
              faults: dev1Faults,
              setFaults: setDev1Faults,
              feedback: dev1Feedback,
              setFeedback: setDev1Feedback,
              net: dev1Net,
            },
            {
              num: 2,
              title: 'Pregunta de Desarrollo 2 · Forma y Contexto (máx. 30 pts)',
              prompt: exam?.dev_q2_prompt,
              answer: selected.dev2_answer,
              criteria: exam?.dev_rubric?.q2_criteria || [],
              model: exam?.dev_rubric?.q2_model_answer,
              raw: dev2Raw,
              setRaw: setDev2Raw,
              faults: dev2Faults,
              setFaults: setDev2Faults,
              feedback: dev2Feedback,
              setFeedback: setDev2Feedback,
              net: dev2Net,
            },
          ].map((q) => (
            <div key={q.num} className="border border-[#D0D5D2] bg-white p-5">
              <h2 className="font-display text-2xl text-black">{q.title}</h2>
              <p className="mt-1 text-xs text-[#4E4B66]">{q.prompt}</p>

              <div className="mt-4 grid gap-4 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-7">
                  <div className="border border-[#EBEBEB] bg-[#F4F4F4] p-4">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                      Respuesta del alumno/a
                    </p>
                    <p className="font-reading whitespace-pre-wrap text-sm leading-relaxed text-[#212121]">
                      {q.answer || '(Sin respuesta)'}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase text-[#4E4B66]">
                        Nota base (0–30)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="30"
                        required
                        value={q.raw}
                        onChange={(e) => q.setRaw(e.target.value)}
                        className="w-full border border-[#D0D5D2] px-3 py-2 text-sm outline-none focus:border-[#0056A7]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase text-[#4E4B66]">
                        Faltas ortog. (−0,2)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={q.faults}
                        onChange={(e) => q.setFaults(e.target.value)}
                        className="w-full border border-[#D0D5D2] px-3 py-2 text-sm outline-none focus:border-[#0056A7]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase text-[#4E4B66]">
                        Nota neta
                      </label>
                      <div className="border border-[#EBEBEB] bg-[#F4F4F4] px-3 py-2 text-sm font-bold text-black">
                        {q.net !== null ? `${formatScore(q.net)} / 30` : '—'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase text-[#4E4B66]">
                      Comentarios para el alumno/a
                    </label>
                    <textarea
                      rows={3}
                      value={q.feedback}
                      onChange={(e) => q.setFeedback(e.target.value)}
                      placeholder="Observaciones de contenido, estilo o correcciones..."
                      className="w-full border border-[#D0D5D2] p-3 text-sm outline-none focus:border-[#0056A7]"
                    />
                  </div>
                </div>

                {/* Rúbrica lateral */}
                <div className="border border-[#EBEBEB] bg-[#F4F4F4] p-4 text-xs text-[#4E4B66] lg:col-span-5">
                  <div className="mb-2 flex items-center gap-1.5 font-semibold text-[#0056A7]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Rúbrica y respuesta orientativa</span>
                  </div>
                  {q.criteria.length > 0 && (
                    <ul className="mb-3 list-disc space-y-1 pl-4">
                      {q.criteria.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  )}
                  {q.model && (
                    <div className="border-t border-[#D0D5D2] pt-2">
                      <p className="font-semibold text-[#212121]">Modelo:</p>
                      <p className="font-reading mt-1 leading-relaxed">{q.model}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="border border-[#D0D5D2] px-4 py-2.5 text-xs font-semibold text-[#4E4B66] hover:border-[#212121]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#0056A7] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#004486] disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar calificación'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#D0D5D2] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0056A7]">
            Administración docente
          </p>
          <h1 className="font-display mt-1 text-4xl text-black">
            Panel de entregas y corrección
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAllAttempts}
          className="inline-flex items-center gap-1.5 border border-[#D0D5D2] px-3 py-2 text-xs font-semibold text-[#212121] hover:border-[#212121]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Actualizar
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'submitted', label: `Pendientes (${counts.submitted})` },
          { id: 'graded', label: `Calificados (${counts.graded})` },
          { id: 'all', label: `Todas las entregas (${counts.all})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              filter === tab.id
                ? 'bg-[#0056A7] text-white'
                : 'border border-[#D0D5D2] bg-white text-[#4E4B66] hover:border-[#212121]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 border border-[#CF2E2E]/40 bg-[#CF2E2E]/5 p-3 text-xs text-[#CF2E2E]">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#4E4B66]">Cargando entregas...</p>
      ) : visibleAttempts.length === 0 ? (
        <div className="border border-[#D0D5D2] bg-[#F4F4F4] p-8 text-center text-sm text-[#4E4B66]">
          No hay entregas en esta categoría.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleAttempts.map((att) => {
            const exam = examsById[att.exam_id];
            return (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#D0D5D2] bg-white p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-black">
                      {att.profiles?.display_name || 'Alumno/a'}
                    </span>
                    <span className="text-xs text-[#858585]">{att.profiles?.email}</span>
                  </div>
                  <p className="font-display mt-0.5 text-xl text-[#212121]">
                    {exam?.title || att.exam_id}
                  </p>
                  <p className="text-xs text-[#4E4B66]">
                    Test: {formatScore(att.test_score)}/40 ({att.test_hits}A / {att.test_errors}E /{' '}
                    {att.test_blanks}B) · Entregado:{' '}
                    {att.submitted_at
                      ? new Date(att.submitted_at).toLocaleString('es-ES')
                      : '—'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {att.status === 'graded' ? (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        Number(att.total_score) >= 50 ? 'text-[#008000]' : 'text-[#CF2E2E]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {formatScore(att.total_score)}/100 ({toScale10(att.total_score)})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0056A7]">
                      <Clock className="h-3.5 w-3.5" />
                      Por corregir
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => openGrading(att)}
                    className="inline-flex items-center gap-1.5 bg-[#212121] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-black"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {att.status === 'graded' ? 'Editar nota' : 'Corregir'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
