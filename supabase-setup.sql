-- 우주대작전!! · 선생님 전용 기록 저장 공간 설정 (도라지와 같은 Supabase 프로젝트)
-- Supabase 대시보드 > SQL Editor > New query 에 이 내용을 모두 붙여 넣고 Run 을 누르세요.
-- 고칠 곳은 없어요. 교사 모드 비밀번호는 도라지 교사 화면 비밀번호와 같아요.
-- (도라지 표는 읽기만 하고 바꾸지 않아요.)

-- 1) 차시 열림 상태
create table if not exists public.ms_lessons (
  lesson text primary key,
  is_open boolean not null default false
);
insert into public.ms_lessons (lesson, is_open) values
  ('1', true), ('2', false), ('3', false), ('4', false), ('5', false), ('final', false)
on conflict (lesson) do nothing;

-- 2) 점수(랭킹) 기록
create table if not exists public.ms_scores (
  id         text primary key check (char_length(id) between 4 and 40),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 14),
  lesson     text not null references public.ms_lessons(lesson),
  score      int  not null check (score between 0 and 200000),
  wave       int  not null default 0,
  correct    int  not null default 0,
  total      int  not null default 0,
  seconds    int  not null default 0
);
create index if not exists ms_scores_rank on public.ms_scores (lesson, score desc, created_at);

-- 3) 문제 유형별 맞힘 기록
create table if not exists public.ms_logs (
  id         bigserial primary key,
  score_id   text not null references public.ms_scores(id) on delete cascade,
  created_at timestamptz not null default now(),
  lesson     text not null,
  qtype      text not null,
  ok         boolean not null
);
create index if not exists ms_logs_lesson on public.ms_logs (lesson);

-- 표는 바깥에서 직접 읽거나 쓸 수 없게 잠금. 아래 함수로만 드나듦
alter table public.ms_lessons enable row level security;
alter table public.ms_scores  enable row level security;
alter table public.ms_logs    enable row level security;
revoke all on public.ms_lessons from anon, authenticated;
revoke all on public.ms_scores  from anon, authenticated;
revoke all on public.ms_logs    from anon, authenticated;

-- 비밀번호 확인 (도라지 교사 비밀번호 사용)
create or replace function public.ms_check_pw(p_password text) returns void
language plpgsql security definer stable set search_path = public, pg_catalog as $$
begin
  if not exists (select 1 from doraji_settings where id = 1 and teacher_pw_hash = doraji_hash(p_password)) then
    raise exception '비밀번호가 달라요';
  end if;
end $$;

-- 4) 학생: 열린 차시 보기
create or replace function public.ms_settings() returns jsonb
language sql security definer stable set search_path = public, pg_catalog as $$
  select coalesce(jsonb_object_agg(lesson, is_open), '{}'::jsonb) from ms_lessons
$$;

-- 5) 학생: 랭킹 (차시별 상위 20)
create or replace function public.ms_ranking(p_lesson text)
returns table (id text, "time" timestamptz, name text, lesson text, score int, wave int, correct int, total int)
language sql security definer stable set search_path = public, pg_catalog as $$
  select s.id, s.created_at, s.name, s.lesson, s.score, s.wave, s.correct, s.total
  from ms_scores s where s.lesson = p_lesson
  order by s.score desc, s.created_at
  limit 20
$$;

-- 6) 학생: 점수 저장 (같은 기록이 두 번 들어와도 한 번만)
create or replace function public.ms_submit(p_rec jsonb) returns void
language plpgsql security definer set search_path = public, pg_catalog as $$
declare
  v_id text := left(p_rec->>'id', 40);
  v_name text := left(trim(coalesce(p_rec->>'name', '')), 14);
  v_lesson text := p_rec->>'lesson';
  v_n int;
begin
  if v_name = '' or not exists (select 1 from ms_lessons where lesson = v_lesson) then
    raise exception '잘못된 기록';
  end if;
  insert into ms_scores (id, name, lesson, score, wave, correct, total, seconds)
  values (v_id, v_name, v_lesson, (p_rec->>'score')::int,
          coalesce((p_rec->>'wave')::int, 0), coalesce((p_rec->>'correct')::int, 0),
          coalesce((p_rec->>'total')::int, 0), coalesce((p_rec->>'seconds')::int, 0))
  on conflict (id) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 0 then return; end if;
  insert into ms_logs (score_id, lesson, qtype, ok)
  select v_id, v_lesson, left(coalesce(l->>'type', ''), 40), coalesce((l->>'ok')::boolean, false)
  from (select l from jsonb_array_elements(coalesce(p_rec->'log', '[]'::jsonb)) l limit 300) x;
end $$;

-- 7) 교사: 로그인 / 차시 열고 닫기 / 기록 지우기 / 문제 유형 통계
create or replace function public.ms_login(p_password text) returns void
language plpgsql security definer stable set search_path = public, pg_catalog as $$
begin perform ms_check_pw(p_password); end $$;

create or replace function public.ms_set_open(p_password text, p_lesson text, p_open boolean) returns void
language plpgsql security definer set search_path = public, pg_catalog as $$
begin
  perform ms_check_pw(p_password);
  insert into ms_lessons (lesson, is_open) values (p_lesson, p_open)
  on conflict (lesson) do update set is_open = excluded.is_open;
end $$;

create or replace function public.ms_delete_score(p_password text, p_id text) returns void
language plpgsql security definer set search_path = public, pg_catalog as $$
begin
  perform ms_check_pw(p_password);
  delete from ms_scores where id = p_id;
end $$;

create or replace function public.ms_stats(p_password text, p_lesson text)
returns table (type text, total int, correct int)
language plpgsql security definer stable set search_path = public, pg_catalog as $$
begin
  perform ms_check_pw(p_password);
  return query
    select l.qtype, count(*)::int, count(*) filter (where l.ok)::int
    from ms_logs l where l.lesson = p_lesson group by l.qtype;
end $$;

revoke all on function public.ms_check_pw(text) from public, anon, authenticated;
revoke all on function public.ms_settings() from public;
revoke all on function public.ms_ranking(text) from public;
revoke all on function public.ms_submit(jsonb) from public;
revoke all on function public.ms_login(text) from public;
revoke all on function public.ms_set_open(text, text, boolean) from public;
revoke all on function public.ms_delete_score(text, text) from public;
revoke all on function public.ms_stats(text, text) from public;
grant execute on function public.ms_settings() to anon, authenticated;
grant execute on function public.ms_ranking(text) to anon, authenticated;
grant execute on function public.ms_submit(jsonb) to anon, authenticated;
grant execute on function public.ms_login(text) to anon, authenticated;
grant execute on function public.ms_set_open(text, text, boolean) to anon, authenticated;
grant execute on function public.ms_delete_score(text, text) to anon, authenticated;
grant execute on function public.ms_stats(text, text) to anon, authenticated;

-- 사이트가 새 함수를 바로 알아보도록 새로고침
notify pgrst, 'reload schema';
