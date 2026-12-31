-- Orbit starter schema. Run this file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text default '',
  color text default '#7667e8',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  description text default '',
  status text not null default 'todo' check (status in ('todo','in_progress','review','done')),
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  due_date date,
  assignee_id uuid references auth.users(id) on delete set null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.task_attachments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists tasks_workspace_status_idx on public.tasks(workspace_id, status);
create index if not exists tasks_due_date_idx on public.tasks(due_date);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.task_attachments enable row level security;

-- SECURITY DEFINER helper avoids recursive RLS checks on workspace_members.
create or replace function public.is_workspace_member(_workspace_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = _workspace_id and user_id = auth.uid()
  );
$$;

drop policy if exists "Members can view workspaces" on public.workspaces;
drop policy if exists "Users can create own workspaces" on public.workspaces;
drop policy if exists "Members can view workspace members" on public.workspace_members;
drop policy if exists "Workspace owners can add members" on public.workspace_members;
drop policy if exists "Members can view projects" on public.projects;
drop policy if exists "Members can create projects" on public.projects;
drop policy if exists "Members can update projects" on public.projects;
drop policy if exists "Members can view tasks" on public.tasks;
drop policy if exists "Members can create tasks" on public.tasks;
drop policy if exists "Members can update tasks" on public.tasks;
drop policy if exists "Members can delete tasks" on public.tasks;
drop policy if exists "Workspace members can read task comments" on public.task_comments;
drop policy if exists "Members can add task comments" on public.task_comments;
drop policy if exists "Members can read attachments" on public.task_attachments;
drop policy if exists "Members can add attachments" on public.task_attachments;

create policy "Members can view workspaces" on public.workspaces
for select to authenticated using (public.is_workspace_member(id) or owner_id = auth.uid());
create policy "Users can create own workspaces" on public.workspaces
for insert to authenticated with check (owner_id = auth.uid());

create policy "Members can view workspace members" on public.workspace_members
for select to authenticated using (public.is_workspace_member(workspace_id));
create policy "Workspace owners can add members" on public.workspace_members
for insert to authenticated with check (
  exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid())
);

create policy "Members can view projects" on public.projects
for select to authenticated using (public.is_workspace_member(workspace_id));
create policy "Members can create projects" on public.projects
for insert to authenticated with check (created_by = auth.uid() and public.is_workspace_member(workspace_id));
create policy "Members can update projects" on public.projects
for update to authenticated using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "Members can view tasks" on public.tasks
for select to authenticated using (public.is_workspace_member(workspace_id));
create policy "Members can create tasks" on public.tasks
for insert to authenticated with check (created_by = auth.uid() and public.is_workspace_member(workspace_id));
create policy "Members can update tasks" on public.tasks
for update to authenticated using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));
create policy "Members can delete tasks" on public.tasks
for delete to authenticated using (public.is_workspace_member(workspace_id));

create policy "Workspace members can read task comments" on public.task_comments
for select to authenticated using (
  exists (select 1 from public.tasks t where t.id = task_id and public.is_workspace_member(t.workspace_id))
);
create policy "Members can add task comments" on public.task_comments
for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.tasks t where t.id = task_id and public.is_workspace_member(t.workspace_id))
);
create policy "Members can read attachments" on public.task_attachments
for select to authenticated using (
  exists (select 1 from public.tasks t where t.id = task_id and public.is_workspace_member(t.workspace_id))
);
create policy "Members can add attachments" on public.task_attachments
for insert to authenticated with check (
  uploaded_by = auth.uid() and exists (select 1 from public.tasks t where t.id = task_id and public.is_workspace_member(t.workspace_id))
);

-- After creating a workspace from the app, insert its owner into workspace_members
-- with role='owner'. Storage bucket policies should be added before enabling uploads.
