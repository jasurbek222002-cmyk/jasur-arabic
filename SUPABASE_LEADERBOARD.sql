-- ============================================================================
-- Jasur Arabic — Umumiy talabalar reytingi (Supabase SQL)
-- ============================================================================
-- Ushbu kodni Supabase dashboard -> SQL Editor bo'limiga joylab RUN bosing.
-- Keyin Project Settings -> API dan Project URL va anon public key ni
-- js/config.js faylidagi url va key maydonlariga yozing.
-- ============================================================================

create table if not exists public.ja_scores (
  id bigserial primary key,
  student_token text not null check (char_length(student_token) between 4 and 128),
  student_name text not null check (char_length(trim(student_name)) between 2 and 60),
  section text not null default 'Manhaj',
  topic text not null default '',
  good integer not null default 0 check (good >= 0 and good <= 500),
  total integer not null default 0 check (total >= 0 and total <= 500 and total >= good),
  score integer not null default 0 check (score >= 0 and score <= greatest(good * 20, 0)),
  seconds integer not null default 0 check (seconds >= 0 and seconds <= 86400),
  created_at timestamptz not null default now()
);

create index if not exists ja_scores_created_at_idx on public.ja_scores (created_at desc);
create index if not exists ja_scores_token_idx on public.ja_scores (student_token);

-- Xavfsizlik: jadvalga to'g'ridan-to'g'ri anon SELECT/INSERT yopiq.
-- Barcha amallar quyidagi SECURITY DEFINER RPC funksiyalari orqali bajariladi,
-- shuning uchun talabalarning maxfiy tokenlari boshqalarga ko'rinmaydi.
alter table public.ja_scores enable row level security;

-- 1) Test natijasini reyting bazasiga yozish
create or replace function public.submit_leaderboard_score(
  p_token text,
  p_name text,
  p_section text,
  p_topic text,
  p_good integer,
  p_total integer,
  p_score integer,
  p_seconds integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id bigint;
  v_name text := trim(coalesce(p_name, ''));
  v_token text := trim(coalesce(p_token, ''));
  v_section text := left(trim(coalesce(p_section, 'Manhaj')), 40);
  v_topic text := left(trim(coalesce(p_topic, '')), 80);
  v_good integer := greatest(0, least(coalesce(p_good, 0), 500));
  v_total integer := greatest(v_good, least(coalesce(p_total, 0), 500));
  v_max_score integer := v_good * 20;
  v_score integer := greatest(0, least(coalesce(p_score, v_good * 10), v_max_score));
  v_seconds integer := greatest(0, least(coalesce(p_seconds, 0), 86400));
begin
  if char_length(v_token) < 4 or char_length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'invalid_student');
  end if;

  if v_total <= 0 then
    return jsonb_build_object('ok', false, 'error', 'empty_test');
  end if;

  insert into public.ja_scores (
    student_token, student_name, section, topic, good, total, score, seconds
  ) values (
    v_token, left(v_name, 60), v_section, v_topic, v_good, v_total, v_score, v_seconds
  )
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

-- 2) Umumiy / Oylik / Haftalik reytingni olish
-- p_period: 'week' | 'month' | 'all'
-- Vaqt mintaqasi: Asia/Tashkent (hafta dushanbadan, oy 1-sanadan boshlanadi)
create or replace function public.get_leaderboard(
  p_period text default 'all',
  p_limit integer default 100,
  p_token text default null
)
returns table (
  rank integer,
  student_name text,
  total_score integer,
  total_good integer,
  total_questions integer,
  tests_count integer,
  last_active timestamptz,
  is_me boolean
)
language sql
security definer
set search_path = public
as $$
  with bounds as (
    select
      case
        when p_period = 'week' then
          date_trunc('week', timezone('Asia/Tashkent', now())) at time zone 'Asia/Tashkent'
        when p_period = 'month' then
          date_trunc('month', timezone('Asia/Tashkent', now())) at time zone 'Asia/Tashkent'
        else
          '-infinity'::timestamptz
      end as start_at
  ),
  grouped as (
    select
      s.student_token,
      (array_agg(s.student_name order by s.created_at desc))[1] as student_name,
      sum(s.score)::integer as total_score,
      sum(s.good)::integer as total_good,
      sum(s.total)::integer as total_questions,
      count(*)::integer as tests_count,
      max(s.created_at) as last_active
    from public.ja_scores s, bounds b
    where s.created_at >= b.start_at
    group by s.student_token
  ),
  ranked as (
    select
      row_number() over (order by g.total_score desc, g.total_good desc, g.last_active asc)::integer as rank,
      g.student_name,
      g.total_score,
      g.total_good,
      g.total_questions,
      g.tests_count,
      g.last_active,
      (p_token is not null and length(trim(p_token)) > 0 and g.student_token = trim(p_token)) as is_me
    from grouped g
  )
  select *
  from ranked
  order by rank asc
  limit greatest(1, least(coalesce(p_limit, 100), 200));
$$;

grant execute on function public.submit_leaderboard_score(text, text, text, text, integer, integer, integer, integer) to anon, authenticated;
grant execute on function public.get_leaderboard(text, integer, text) to anon, authenticated;
