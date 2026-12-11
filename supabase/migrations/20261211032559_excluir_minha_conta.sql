-- A API só aceita a identidade da própria sessão. As tabelas de estudo usam ON DELETE CASCADE.
create schema if not exists solo_privado;
revoke all on schema solo_privado from public;
grant usage on schema solo_privado to authenticated;

create function solo_privado.excluir_minha_conta()
returns void language plpgsql security definer set search_path = ''
as $$
declare
  usuario uuid := auth.uid();
begin
  if usuario is null or not exists (
    select 1 from auth.sessions
    where user_id = usuario and id::text = (auth.jwt() ->> 'session_id')
  ) then
    raise exception 'Sessão inválida' using errcode = '28000';
  end if;
  delete from auth.users where id = usuario;
end;
$$;
revoke all on function solo_privado.excluir_minha_conta() from public, anon;
grant execute on function solo_privado.excluir_minha_conta() to authenticated;

create function public.excluir_minha_conta()
returns void language sql security invoker set search_path = ''
as $$ select solo_privado.excluir_minha_conta() $$;
revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;
