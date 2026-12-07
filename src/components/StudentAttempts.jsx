import { CheckCircle2, Clock, FileText } from 'lucide-react';
import { formatScore, toScale10 } from '../lib/scoring';

export default function StudentAttempts({ attempts, examsById, onOpenAttempt, onContinueAttempt }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 border-b border-[#D0D5D2] pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0056A7]">
          Historial personal
        </p>
        <h1 className="font-display mt-1 text-4xl text-black">Mis entregas y calificaciones</h1>
      </div>

      {attempts.length === 0 ? (
        <div className="border border-[#D0D5D2] bg-[#F4F4F4] p-8 text-center text-sm text-[#4E4B66]">
          Todavía no has iniciado ningún simulacro. Accede al catálogo para comenzar.
        </div>
      ) : (
        <div className="space-y-3">
          {attempts.map((att) => {
            const exam = examsById[att.exam_id];
            return (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#D0D5D2] bg-white p-4"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#858585]">
                    {exam?.exam_type === 'general'
                      ? 'Simulacro General'
                      : `Tema ${exam?.topic_number ?? ''}`}
                  </p>
                  <h2 className="font-display text-2xl text-black">
                    {exam?.title || att.exam_id}
                  </h2>
                  <p className="mt-1 text-xs text-[#4E4B66]">
                    Test: {formatScore(att.test_score)}/40 ({att.test_hits}A / {att.test_errors}E /{' '}
                    {att.test_blanks}B)
                    {att.submitted_at &&
                      ` · Entregado ${new Date(att.submitted_at).toLocaleDateString('es-ES')}`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {att.status === 'graded' ? (
                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          Number(att.total_score) >= 50 ? 'text-[#008000]' : 'text-[#CF2E2E]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {formatScore(att.total_score)} / 100 ({toScale10(att.total_score)})
                      </span>
                    </div>
                  ) : att.status === 'submitted' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0056A7]">
                      <Clock className="h-3.5 w-3.5" />
                      Pendiente de corrección
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4E4B66]">
                      <FileText className="h-3.5 w-3.5" />
                      Borrador en curso
                    </span>
                  )}

                  {att.status === 'in_progress' ? (
                    <button
                      type="button"
                      onClick={() => onContinueAttempt(exam, att)}
                      className="bg-[#0056A7] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#004486]"
                    >
                      Continuar
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenAttempt(att)}
                      className="border border-[#D0D5D2] px-3.5 py-2 text-xs font-semibold text-[#212121] hover:border-[#212121]"
                    >
                      Ver detalle
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
