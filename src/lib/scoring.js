/**
 * Cálculo oficial de puntuaciones — Primer Ejercicio ESAD Murcia
 * Escala 0–100 puntos (equivalente a 0–10):
 *  - Test (40 preguntas): +1 acierto, -0.5 error, 0 en blanco (mín. 0, máx. 40).
 *  - Desarrollo 1: hasta 30 puntos (-0.2 por falta de ortografía).
 *  - Desarrollo 2: hasta 30 puntos (-0.2 por falta de ortografía).
 *  - Aprobado eliminatorio: >= 50 puntos (5,00 / 10).
 */

export function calculateTestStats(questions, testAnswers = {}) {
  let hits = 0;
  let errors = 0;
  let blanks = 0;

  for (const q of questions) {
    const key = String(q.position);
    const chosen = testAnswers[key];
    if (chosen === undefined || chosen === null || chosen === '') {
      blanks += 1;
    } else if (Number(chosen) === Number(q.correct_index)) {
      hits += 1;
    } else {
      errors += 1;
    }
  }

  const rawNet = hits - errors * 0.5;
  const score = Math.max(0, Math.round(rawNet * 100) / 100);

  return { hits, errors, blanks, rawNet, score };
}

export function calculateDevNetScore(rawScore, spellingFaults = 0) {
  if (rawScore === null || rawScore === undefined || rawScore === '') return null;
  const base = Math.min(30, Math.max(0, Number(rawScore)));
  const penalty = Math.max(0, Number(spellingFaults || 0)) * 0.2;
  return Math.max(0, Math.round((base - penalty) * 100) / 100);
}

export function calculateTotalScore(testScore, dev1Net, dev2Net) {
  const t = Number(testScore || 0);
  const d1 = dev1Net !== null && dev1Net !== undefined ? Number(dev1Net) : 0;
  const d2 = dev2Net !== null && dev2Net !== undefined ? Number(dev2Net) : 0;
  return Math.round((t + d1 + d2) * 100) / 100;
}

export function toScale10(score100) {
  if (score100 === null || score100 === undefined) return '—';
  return (Number(score100) / 10).toFixed(2);
}

export function formatScore(val) {
  if (val === null || val === undefined) return '—';
  return Number(val).toFixed(2).replace(/\.00$/, '');
}
