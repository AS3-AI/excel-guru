-- New Supabase projects no longer give the API roles access to tables created
-- by SQL, so grant exactly what the app uses:
--   service_role  : every server read and write (admin client, bypasses RLS)
--   authenticated : read only; RLS "read own ..." policies limit it to the
--                   learner's own rows, and tables without a policy return nothing
--   anon          : no table access (signed-out visitors never query tables)
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select on all tables in schema public to authenticated;

-- The leaderboard views stay server-only (0001_init, 0005_security).
revoke all on public.leaderboard_points_today from anon, authenticated;
revoke all on public.leaderboard_streaks_today from anon, authenticated;

-- Tables and sequences added by later migrations reach the server automatically.
alter default privileges for role postgres in schema public grant all on tables to service_role;
alter default privileges for role postgres in schema public grant usage, select on sequences to service_role;
