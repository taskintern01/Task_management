# Orbit — Task Management Platform

A modern task and team workspace built with React, Vite, Tailwind CSS and Supabase.

## Run locally
1. Install Node.js (LTS).
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your Supabase project URL and **publishable** key to `.env`.
5. Run `npm run dev`.

Never put a Supabase secret/service-role key in frontend code or commit it to GitHub.

## Current build
- Responsive dashboard and sidebar navigation
- Task search, status filters, task creation and completion
- Kanban, list, calendar and table view shells
- Supabase client configuration (environment variables)
- SQL starter schema with row-level security

The current task board uses demo data until authentication and database policies are configured.
