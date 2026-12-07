-- ==============================================================================
-- SCHEMA SUPABASE DEFINITIVO (FASE 3): ESAD-ESTUDIO (ESAD MURCIA 2027-2028)
-- ==============================================================================

-- 1. Perfiles de usuario (sin auto-registro como admin)
create table if not exists public.profiles (
    id uuid references auth.users(id) on delete cascade primary key,
    display_name text not null,
    email text not null,
    role text not null default 'student' check (role in ('student', 'admin')),
    privacy_accepted_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Simulacros (17 temáticos + 6 generales)
create table if not exists public.exams (
    id text primary key,
    title text not null,
    description text,
    exam_type text not null check (exam_type in ('thematic', 'general')),
    topic_number integer check (topic_number between 0 and 16),
    is_active boolean not null default true,
    fragment_author text,
    fragment_work text,
    fragment_act_scene text,
    fragment_edition text,
    fragment_text text,
    dev_q1_prompt text,
    dev_q2_prompt text,
    dev_rubric jsonb default '{}'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Preguntas tipo test (40 por simulacro)
create table if not exists public.questions (
    id uuid default gen_random_uuid() primary key,
    exam_id text references public.exams(id) on delete cascade not null,
    position integer not null,
    topic_number integer not null check (topic_number between 0 and 16),
    syllabus_ref text not null,
    statement text not null,
    options jsonb not null,
    correct_index integer not null check (correct_index between 0 and 3),
    explanation_correct text not null,
    explanation_incorrect text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Intentos y entregas de exámenes
create table if not exists public.exam_attempts (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    exam_id text references public.exams(id) on delete cascade not null,
    status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'graded')),
    test_answers jsonb not null default '{}'::jsonb,
    dev1_answer text not null default '',
    dev2_answer text not null default '',
    test_hits integer default 0,
    test_errors integer default 0,
    test_blanks integer default 0,
    test_score numeric(5,2) default 0,
    dev1_score numeric(5,2),
    dev1_spelling_faults integer default 0,
    dev1_feedback text,
    dev2_score numeric(5,2),
    dev2_spelling_faults integer default 0,
    dev2_feedback text,
    total_score numeric(5,2),
    started_at timestamp with time zone default timezone('utc'::text, now()) not null,
    submitted_at timestamp with time zone,
    graded_at timestamp with time zone,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_questions_exam_position on public.questions (exam_id, position);
create index if not exists idx_attempts_user_id on public.exam_attempts (user_id);
create index if not exists idx_attempts_status on public.exam_attempts (status);

-- ==============================================================================
-- FUNCIONES AUXILIARES Y TRIGGERS DE SEGURIDAD
-- ==============================================================================

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Crear perfil automáticamente al registrarse (siempre con rol 'student')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email, role, privacy_accepted_at)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'student',
    case
      when (new.raw_user_meta_data->>'privacy_accepted_at') is not null
        then (new.raw_user_meta_data->>'privacy_accepted_at')::timestamptz
      else now()
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Evitar que un alumno escale su propio rol o modifique notas de desarrollo
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

create or replace function public.protect_attempt_grading()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := timezone('utc'::text, now());
  if auth.uid() is not null and not public.is_admin() then
    if old.status = 'graded' then
      raise exception 'No se puede modificar un simulacro ya calificado.';
    end if;
    if new.status = 'graded' then
      new.status := old.status;
    end if;
    new.dev1_score := old.dev1_score;
    new.dev1_spelling_faults := old.dev1_spelling_faults;
    new.dev1_feedback := old.dev1_feedback;
    new.dev2_score := old.dev2_score;
    new.dev2_spelling_faults := old.dev2_spelling_faults;
    new.dev2_feedback := old.dev2_feedback;
    new.graded_at := old.graded_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_attempt_grading on public.exam_attempts;
create trigger trg_protect_attempt_grading
  before update on public.exam_attempts
  for each row execute function public.protect_attempt_grading();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS / RGPD)
-- ==============================================================================

alter table public.profiles enable row level security;
alter table public.exams enable row level security;
alter table public.questions enable row level security;
alter table public.exam_attempts enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- EXAMS
drop policy if exists "exams_select_active_or_admin" on public.exams;
create policy "exams_select_active_or_admin"
  on public.exams for select
  to authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "exams_admin_write" on public.exams;
create policy "exams_admin_write"
  on public.exams for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- QUESTIONS
drop policy if exists "questions_select_authenticated" on public.questions;
create policy "questions_select_authenticated"
  on public.questions for select
  to authenticated
  using (
    exists (
      select 1 from public.exams e
      where e.id = exam_id and (e.is_active = true or public.is_admin())
    )
  );

drop policy if exists "questions_admin_write" on public.questions;
create policy "questions_admin_write"
  on public.questions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- EXAM_ATTEMPTS
drop policy if exists "attempts_select_own_or_admin" on public.exam_attempts;
create policy "attempts_select_own_or_admin"
  on public.exam_attempts for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "attempts_insert_own" on public.exam_attempts;
create policy "attempts_insert_own"
  on public.exam_attempts for insert
  to authenticated
  with check (auth.uid() = user_id and status in ('in_progress', 'submitted'));

drop policy if exists "attempts_update_own_or_admin" on public.exam_attempts;
create policy "attempts_update_own_or_admin"
  on public.exam_attempts for update
  to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- ==============================================================================
-- NOTA PARA LA PROFESORA (PROMOCIÓN A ADMIN):
-- Una vez te hayas registrado en la web con tu correo (ej. hola@unestudio.art),
-- ejecuta en el SQL Editor de Supabase:
--   update public.profiles set role = 'admin' where email = 'hola@unestudio.art';
-- ==============================================================================
