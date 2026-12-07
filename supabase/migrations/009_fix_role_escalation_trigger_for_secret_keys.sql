-- STARKVEN Technologies — Support Supabase sb_secret_ keys in prevent_profile_role_escalation()
-- Keeps role-escalation protection active for all anon/authenticated callers while
-- recognizing PostgREST's service_role execution context for both legacy JWTs and sb_secret_ keys.
-- Preserves all existing RLS policies, grants, triggers, and customer permissions.

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_user <> 'service_role'
       and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
      raise exception 'Role changes are restricted to server-side administration.';
    end if;
  end if;
  return new;
end;
$$;
