import { useMemo, useState } from 'react';
import { Search, Play, RotateCcw, CheckCircle2, Clock, FileText } from 'lucide-react';
import { formatScore, toScale10 } from '../lib/scoring';

export default function ExamCatalog({ exams, attempts, onStartExam, onOpenAttempt }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'thematic' | 'general'
  const [query, setQuery] = useState('');

  const latestAttemptByExam = useMemo(() => {
    const map = {};
    for (const att of attempts) {
      if (!map[att.exam_id]) {
        map[att.exam_id] = att;
      }
    }
    return map;
  }, [attempts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exams.filter((exam) => {
      if (filter !== 'all' && exam.exam_type !== filter) return false;
      if (!q) return true;
      return (
        exam.title.toLowerCase().includes(q) ||
        (exam.fragment_author || '').toLowerCase().includes(q) ||
        (exam.fragment_work || '').toLowerCase().includes(q) ||
        (exam.description || '').toLowerCase().includes(q)
      );
    });
  }, [exams, filter, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 border-b border-[#D0D5D2] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0056A7]">
          Primer Ejercicio · Prueba Teórica
        </p>
        <h1 className="font-display mt-1 text-4xl text-black sm:text-5xl">
          Catálogo de Simulacros
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#4E4B66]">
          Cada simulacro reproduce la estructura oficial: <strong>40 preguntas tipo test</strong>{' '}
          (40 pts; +1 acierto, −0,5 error, 0 blanco) y <strong>2 preguntas de comentario de texto</strong>{' '}
          (30 + 30 pts; −0,2 por falta de ortografía). Superado con ≥ 50/100 (5,00/10).
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `Todos (${exams.length})` },
            {
              id: 'thematic',
              label: `Temáticos (${exams.filter((e) => e.exam_type === 'thematic').length})`,
            },
            {
              id: 'general',
              label: `Generales (${exams.filter((e) => e.exam_type === 'general').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                filter === tab.id
                  ? 'bg-[#212121] text-white'
                  : 'border border-[#D0D5D2] bg-white text-[#4E4B66] hover:border-[#212121]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#858585]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar autor, obra o tema..."
            className="w-full border border-[#D0D5D2] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0056A7]"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((exam) => {
          const latest = latestAttemptByExam[exam.id];
          const isPendingFrag = exam.fragment_text?.includes('[FRAGMENTO AUTORIZADO PENDIENTE DE AÑADIR]');

          return (
            <article
              key={exam.id}
              className="flex flex-col justify-between border border-[#D0D5D2] bg-white p-5 transition hover:border-[#212121]"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                      exam.exam_type === 'general'
                        ? 'bg-[#0056A7] text-white'
                        : 'bg-[#F4F4F4] text-[#212121]'
                    }`}
                  >
                    {exam.exam_type === 'general'
                      ? 'Simulacro General'
                      : `Tema ${exam.topic_number}`}
                  </span>

                  {latest?.status === 'graded' && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        Number(latest.total_score) >= 50 ? 'text-[#008000]' : 'text-[#CF2E2E]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {formatScore(latest.total_score)}/100 ({toScale10(latest.total_score)})
                    </span>
                  )}
                  {latest?.status === 'submitted' && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0056A7]">
                      <Clock className="h-3.5 w-3.5" />
                      Pendiente corrección
                    </span>
                  )}
                  {latest?.status === 'in_progress' && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4E4B66]">
                      <FileText className="h-3.5 w-3.5" />
                      En curso
                    </span>
                  )}
                </div>

                <h2 className="font-display text-2xl leading-tight text-black">{exam.title}</h2>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4E4B66]">
                  {exam.description}
                </p>

                <div className="mt-4 border-t border-[#EBEBEB] pt-3 text-xs text-[#4E4B66]">
                  <span className="font-semibold text-[#212121]">Fragmento: </span>
                  {exam.fragment_author} — <em>{exam.fragment_work}</em>
                  {isPendingFrag && (
                    <span className="ml-1.5 inline-block rounded bg-[#CF2E2E]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#CF2E2E]">
                      Fragmento pendiente
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2">
                {latest?.status === 'in_progress' ? (
                  <button
                    type="button"
                    onClick={() => onStartExam(exam, latest)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#0056A7] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#004486]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Continuar simulacro
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartExam(exam, null)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#212121] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-black"
                  >
                    <Play className="h-3.5 w-3.5" />
                    {latest ? 'Nuevo intento' : 'Realizar simulacro'}
                  </button>
                )}

                {latest && latest.status !== 'in_progress' && (
                  <button
                    type="button"
                    onClick={() => onOpenAttempt(latest)}
                    className="border border-[#D0D5D2] px-3 py-2 text-xs font-semibold text-[#212121] transition hover:border-[#212121]"
                  >
                    Ver resultado
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
