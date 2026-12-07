import { useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { LOCAL_EXAMS } from './data/localExams';
import Navbar from './components/Navbar';
import AuthView from './components/AuthView';
import ExamCatalog from './components/ExamCatalog';
import ExamRunner from './components/ExamRunner';
import AttemptResult from './components/AttemptResult';
import StudentAttempts from './components/StudentAttempts';
import AdminPanel from './components/AdminPanel';

function PasswordRecoveryView({ onUpdatePassword }) {
  const [newPass, setNewPass] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (newPass.length < 6) {
      setErr('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setSaving(true);
    setErr('');
    try {
      await onUpdatePassword(newPass);
    } catch (e2) {
      setErr(e2.message || 'No se pudo actualizar la contraseña.');
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F4F4] px-4">
      <div className="w-full max-w-md border border-[#D0D5D2] bg-white p-6 sm:p-8">
        <h1 className="font-display text-3xl text-black">Nueva contraseña</h1>
        <p className="mt-1 text-xs text-[#4E4B66]">
          Introduce tu nueva contraseña para acceder a ESAD·ESTUDIO.
        </p>
        {err && (
          <div className="mt-4 border border-[#CF2E2E]/40 bg-[#CF2E2E]/5 p-3 text-xs text-[#CF2E2E]">
            {err}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            required
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className="w-full border border-[#D0D5D2] px-3 py-2 text-sm outline-none focus:border-[#0056A7]"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#0056A7] py-2.5 text-sm font-semibold text-white hover:bg-[#004486] disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar nueva contraseña'}
          </button>
        </form>
      </div>
    </div>
  );
}

function AppShell() {
  const { user, profile, isAdmin, loading, recoveryMode, updatePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'attempts' | 'admin'
  const [exams, setExams] = useState([]);
  const [questionsByExam, setQuestionsByExam] = useState({});
  const [attempts, setAttempts] = useState([]);
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);

  // Active view overrides: running an exam or viewing an attempt result
  const [runningState, setRunningState] = useState(null); // { exam, attempt }
  const [viewingAttempt, setViewingAttempt] = useState(null);
  const [changePassOpen, setChangePassOpen] = useState(false);
  const [newPassInput, setNewPassInput] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const examsById = useMemo(() => {
    const map = {};
    for (const ex of exams) map[ex.id] = ex;
    return map;
  }, [exams]);

  useEffect(() => {
    if (!user || !supabase) return;

    async function loadData() {
      const { data: dbExams, error: exErr } = await supabase
        .from('exams')
        .select('*')
        .order('exam_type', { ascending: false }) // thematic / general
        .order('topic_number', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true });

      if (!exErr && dbExams && dbExams.length > 0) {
        setExams(dbExams);
        setUsingLocalFallback(false);

        const { data: dbQuestions } = await supabase
          .from('questions')
          .select('*')
          .order('position', { ascending: true });

        const grouped = {};
        for (const q of dbQuestions || []) {
          if (!grouped[q.exam_id]) grouped[q.exam_id] = [];
          grouped[q.exam_id].push(q);
        }
        setQuestionsByExam(grouped);
      } else {
        // Fallback to local JSON until seed.sql is executed in Supabase
        setExams(LOCAL_EXAMS);
        const grouped = {};
        for (const ex of LOCAL_EXAMS) {
          grouped[ex.id] = ex.questions || [];
        }
        setQuestionsByExam(grouped);
        setUsingLocalFallback(true);
      }

      const { data: myAttempts } = await supabase
        .from('exam_attempts')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      setAttempts(myAttempts || []);
    }

    loadData();
  }, [user]);

  async function handleStartExam(exam, existingDraft) {
    if (existingDraft) {
      setRunningState({ exam, attempt: existingDraft });
      return;
    }

    const { data, error } = await supabase
      .from('exam_attempts')
      .insert({
        user_id: user.id,
        exam_id: exam.id,
        status: 'in_progress',
        test_answers: {},
        dev1_answer: '',
        dev2_answer: '',
      })
      .select('*')
      .single();

    if (error) {
      alert(
        'No se pudo iniciar el simulacro en Supabase. Asegúrate de haber ejecutado supabase/schema.sql y supabase/seed.sql.'
      );
      return;
    }

    setAttempts((prev) => [data, ...prev]);
    setRunningState({ exam, attempt: data });
  }

  async function handleSaveDraft(draftFields) {
    if (!runningState?.attempt?.id) return;
    const { data, error } = await supabase
      .from('exam_attempts')
      .update(draftFields)
      .eq('id', runningState.attempt.id)
      .select('*')
      .single();

    if (error) throw error;
    setRunningState((prev) => (prev ? { ...prev, attempt: data } : null));
    setAttempts((prev) => prev.map((a) => (a.id === data.id ? data : a)));
  }

  async function handleSubmitExam(submitFields) {
    if (!runningState?.attempt?.id) return;
    const { exam, attempt } = runningState;

    const { data, error } = await supabase
      .from('exam_attempts')
      .update({
        ...submitFields,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      })
      .eq('id', attempt.id)
      .select('*')
      .single();

    if (error) throw error;

    setAttempts((prev) => prev.map((a) => (a.id === data.id ? data : a)));
    setRunningState(null);
    setViewingAttempt(data);

    // Notificación opcional por correo (no bloquea si SMTP no está configurado)
    fetch('/api/send-notification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: profile?.display_name,
        studentEmail: profile?.email || user.email,
        examTitle: exam.title,
        testScore: submitFields.test_score,
        hits: submitFields.test_hits,
        errors: submitFields.test_errors,
        blanks: submitFields.test_blanks,
      }),
    }).catch(() => {});
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F4F4] p-6">
        <div className="max-w-lg border border-[#D0D5D2] bg-white p-6">
          <h1 className="font-display text-3xl text-black">Configuración pendiente</h1>
          <p className="mt-2 text-sm text-[#4E4B66]">
            Faltan las variables de entorno <code>VITE_SUPABASE_URL</code> y{' '}
            <code>VITE_SUPABASE_ANON_KEY</code>.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-[#4E4B66]">
        Cargando ESAD·ESTUDIO...
      </div>
    );
  }

  if (recoveryMode) {
    return <PasswordRecoveryView onUpdatePassword={updatePassword} />;
  }

  if (!user) {
    return <AuthView />;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        activeTab={activeTab}
        onNavigate={(tab) => {
          setRunningState(null);
          setViewingAttempt(null);
          setActiveTab(tab);
        }}
        onOpenChangePassword={() => {
          setNewPassInput('');
          setPassMsg('');
          setPassErr('');
          setChangePassOpen(true);
        }}
      />

      {changePassOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm border border-[#D0D5D2] bg-white p-6">
            <h2 className="font-display text-2xl text-black">Cambiar contraseña</h2>
            <p className="mt-1 text-xs text-[#4E4B66]">
              Elige una nueva contraseña personal (mínimo 6 caracteres).
            </p>
            {passErr && (
              <p className="mt-3 border border-[#CF2E2E]/40 bg-[#CF2E2E]/5 p-2 text-xs text-[#CF2E2E]">
                {passErr}
              </p>
            )}
            {passMsg && (
              <p className="mt-3 border border-[#008000]/40 bg-[#008000]/5 p-2 text-xs text-[#008000]">
                {passMsg}
              </p>
            )}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPassErr('');
                setPassMsg('');
                if (newPassInput.length < 6) {
                  setPassErr('Debe tener al menos 6 caracteres.');
                  return;
                }
                setSavingPass(true);
                try {
                  await updatePassword(newPassInput);
                  setPassMsg('Contraseña actualizada correctamente.');
                  setNewPassInput('');
                } catch (err) {
                  setPassErr(err.message || 'No se pudo cambiar la contraseña.');
                } finally {
                  setSavingPass(false);
                }
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="password"
                required
                value={newPassInput}
                onChange={(e) => setNewPassInput(e.target.value)}
                placeholder="Nueva contraseña"
                className="w-full border border-[#D0D5D2] px-3 py-2 text-sm outline-none focus:border-[#0056A7]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setChangePassOpen(false)}
                  className="border border-[#D0D5D2] px-3 py-1.5 text-xs font-semibold text-[#4E4B66]"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={savingPass}
                  className="bg-[#0056A7] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#004486] disabled:opacity-50"
                >
                  {savingPass ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {usingLocalFallback && isAdmin && (
        <div className="border-b border-[#CF2E2E]/30 bg-[#CF2E2E]/5 px-4 py-2 text-center text-xs text-[#CF2E2E]">
          <strong>Aviso Admin:</strong> La base de datos de Supabase aún no tiene cargados los
          simulacros. Ejecuta <code>supabase/schema.sql</code> y <code>supabase/seed.sql</code> en
          el SQL Editor de Supabase.
        </div>
      )}

      {runningState ? (
        <ExamRunner
          exam={runningState.exam}
          questions={questionsByExam[runningState.exam.id] || []}
          initialAttempt={runningState.attempt}
          onSaveDraft={handleSaveDraft}
          onSubmitExam={handleSubmitExam}
          onBack={() => setRunningState(null)}
        />
      ) : viewingAttempt ? (
        <AttemptResult
          attempt={viewingAttempt}
          exam={examsById[viewingAttempt.exam_id] || {}}
          questions={questionsByExam[viewingAttempt.exam_id] || []}
          onBack={() => setViewingAttempt(null)}
        />
      ) : activeTab === 'admin' && isAdmin ? (
        <AdminPanel examsById={examsById} />
      ) : activeTab === 'attempts' ? (
        <StudentAttempts
          attempts={attempts}
          examsById={examsById}
          onOpenAttempt={(att) => setViewingAttempt(att)}
          onContinueAttempt={(exam, att) => setRunningState({ exam, attempt: att })}
        />
      ) : (
        <ExamCatalog
          exams={exams}
          attempts={attempts}
          onStartExam={handleStartExam}
          onOpenAttempt={(att) => setViewingAttempt(att)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
