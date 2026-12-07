-- ==============================================================================
-- SCHEMA SUPABASE (BORRADOR INICIAL - FASE 1/3): ESAD MURCIA 2027-2028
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

-- 2. Simulacros (17 temáticos + 6 generales + personalizados)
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

-- 3. Preguntas tipo test (40 por simulacro o reutilizables desde el banco)
create table if not exists public.questions (
    id uuid default gen_random_uuid() primary key,
    exam_id text references public.exams(id) on delete cascade not null,
    position integer not null,
    topic_number integer not null check (topic_number between 0 and 16),
    syllabus_ref text not null,
    statement text not null,
    options jsonb not null, -- Array de 4 strings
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

-- RLS básica (se completará con funciones helper en Fase 3)
alter table public.profiles enable row level security;
alter table public.exams enable row level security;
alter table public.questions enable row level security;
alter table public.exam_attempts enable row level security;
