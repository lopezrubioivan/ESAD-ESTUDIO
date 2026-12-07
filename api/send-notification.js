import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, TEACHER_EMAIL, APP_BASE_URL } = process.env;

  // Si SMTP aún no está configurado, responde OK sin bloquear la entrega del alumno
  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !TEACHER_EMAIL ||
    SMTP_PASS.includes('tu_contraseña')
  ) {
    return res.status(200).json({ ok: true, skipped: true });
  }

  try {
    const { studentName, studentEmail, examTitle, testScore, hits, errors, blanks } = req.body || {};

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 465),
      secure: Number(SMTP_PORT || 465) === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    const appUrl = APP_BASE_URL || 'https://esad-estudio.vercel.app';

    await transporter.sendMail({
      from: `"ESAD-ESTUDIO" <${SMTP_USER}>`,
      to: TEACHER_EMAIL,
      subject: `[ESAD-ESTUDIO] Nueva entrega: ${studentName || studentEmail} — ${examTitle}`,
      text: [
        `Se ha registrado una nueva entrega de simulacro en ESAD-ESTUDIO.`,
        ``,
        `Alumno/a: ${studentName || '—'} (${studentEmail || '—'})`,
        `Simulacro: ${examTitle || '—'}`,
        `Puntuación Test: ${testScore ?? 0} / 40 (${hits ?? 0} aciertos, ${errors ?? 0} errores, ${blanks ?? 0} en blanco)`,
        ``,
        `Accede al Panel de Profesora para corregir las preguntas de desarrollo:`,
        `${appUrl}`,
      ].join('\n'),
    });

    return res.status(200).json({ ok: true, skipped: false });
  } catch (err) {
    console.error('Error enviando notificación SMTP:', err);
    return res.status(200).json({ ok: false, skipped: true, reason: err.message });
  }
}
