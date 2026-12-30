-- ============================================================================
-- Mero · Migración: agregar y retirar dinero de las cajas
-- Spec: docs/specs/box-transfers.md
--
-- Crea la caja principal, la tabla transfers y sus funciones. No modifica datos.
-- Idempotente. Aplicar a mano en cada proyecto de Supabase.
--
-- Ojo: desde que se aplica, una caja con saldo solo se puede eliminar si hay otra
-- caja principal que lo reciba. Aplicarla en producción junto con la app que permite
-- elegirla.
-- ============================================================================

begin;

-- 1) Caja principal -----------------------------------------------------------
alter table public.boxes add column if not exists is_primary boolean not null default false;

create unique index if not exists boxes_one_primary_per_user
  on public.boxes (user_id) where is_primary;

-- En un solo paso: entre quitar la anterior y marcar la nueva no puede quedar a medias.
create or replace function public.set_primary_box(p_box uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  perform 1 from public.boxes where id = p_box and user_id = auth.uid() for update;
  if not found then
    raise exception 'Caja no encontrada' using errcode = 'P0002', detail = 'BOX_NOT_FOUND';
  end if;

  update public.boxes set is_primary = false, updated_at = now()
   where user_id = auth.uid() and is_primary and id <> p_box;
  update public.boxes set is_primary = true, updated_at = now()
   where id = p_box and not is_primary;
end;
$$;

revoke all on function public.set_primary_box(uuid) from public, anon;
grant execute on function public.set_primary_box(uuid) to authenticated;

-- 2) Movimientos entre cajas ----------------------------------------------------
-- direction se guarda aparte porque la principal puede cambiar o eliminarse después.
-- "deposit" = de la principal a la caja; "withdrawal" = de la caja a la principal.
create table if not exists public.transfers (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  from_box_id uuid references public.boxes(id) on delete set null,
  to_box_id   uuid references public.boxes(id) on delete set null,
  direction   text not null check (direction in ('deposit', 'withdrawal')),
  amount      numeric not null check (amount > 0 and amount < 'Infinity'::numeric),
  date        date not null default (now() at time zone 'America/Bogota')::date,
  created_at  timestamptz not null default now()
);

create index if not exists idx_transfers_user_date on public.transfers (user_id, date desc);
create index if not exists idx_transfers_from_box on public.transfers (from_box_id);
create index if not exists idx_transfers_to_box on public.transfers (to_box_id);

alter table public.transfers enable row level security;

-- Solo lectura: cada fila cambia dos saldos, así que únicamente la escriben las funciones.
drop policy if exists select_own_transfers on public.transfers;
create policy select_own_transfers on public.transfers
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.transfers from anon, authenticated;
grant select on public.transfers to authenticated;

create or replace function public.transfer_between_boxes(
  p_id uuid,
  p_box uuid,
  p_direction text,
  p_amount numeric
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user    uuid := auth.uid();
  v_primary uuid;
  v_from    uuid;
  v_to      uuid;
  v_balance numeric;
begin
  if v_user is null then
    raise exception 'Se requiere una sesión activa' using errcode = '28000';
  end if;

  if p_direction is null or p_direction not in ('deposit', 'withdrawal') then
    raise exception 'Operación no válida' using errcode = '22023', detail = 'INVALID_DIRECTION';
  end if;

  -- El límite superior descarta NaN e Infinity, que numeric sí admite.
  if p_amount is null or not (p_amount > 0 and p_amount < 'Infinity'::numeric)
     or p_amount <> round(p_amount, 3) then
    raise exception 'Monto no válido' using errcode = '22023', detail = 'INVALID_AMOUNT';
  end if;

  select id into v_primary from public.boxes where user_id = v_user and is_primary;
  if v_primary is null then
    raise exception 'Primero marca una caja como principal'
      using errcode = 'P0001', detail = 'PRIMARY_REQUIRED';
  end if;

  if p_box = v_primary then
    raise exception 'Elige una caja distinta de la principal'
      using errcode = '22023', detail = 'SAME_BOX';
  end if;

  -- Bloqueo en orden fijo: dos operaciones cruzadas no se esperan entre sí para siempre.
  perform 1 from public.boxes
    where id in (p_box, v_primary) and user_id = v_user
    order by id
    for update;

  -- Se comprueba con las cajas ya bloqueadas: un reintento simultáneo no mueve dos veces.
  if exists (select 1 from public.transfers where id = p_id and user_id = v_user) then
    return;
  end if;

  if not exists (
    select 1 from public.boxes where id = v_primary and user_id = v_user and is_primary
  ) then
    raise exception 'La caja principal cambió, vuelve a intentarlo'
      using errcode = '40001', detail = 'PRIMARY_CHANGED';
  end if;

  v_from := case when p_direction = 'deposit' then v_primary else p_box end;
  v_to   := case when p_direction = 'deposit' then p_box else v_primary end;

  if not exists (select 1 from public.boxes where id = p_box and user_id = v_user) then
    raise exception 'Caja no encontrada' using errcode = 'P0002', detail = 'BOX_NOT_FOUND';
  end if;

  select balance into v_balance from public.boxes where id = v_from;
  if v_balance < p_amount then
    raise exception 'El monto supera el saldo disponible'
      using errcode = 'P0001', detail = 'INSUFFICIENT_FUNDS';
  end if;

  insert into public.transfers (id, user_id, from_box_id, to_box_id, direction, amount)
  values (p_id, v_user, v_from, v_to, p_direction, p_amount);

  perform set_config('mero.balance_adjustment', '1', true);
  update public.boxes set balance = balance - p_amount, updated_at = now() where id = v_from;
  update public.boxes set balance = balance + p_amount, updated_at = now() where id = v_to;
  perform set_config('mero.balance_adjustment', '', true);
end;
$$;

revoke all on function public.transfer_between_boxes(uuid, uuid, text, numeric) from public, anon;
grant execute on function public.transfer_between_boxes(uuid, uuid, text, numeric)
  to authenticated;

-- 3) Eliminar una caja sin perder su dinero -------------------------------------
-- Como trigger, la regla se cumple venga de donde venga el DELETE.
create or replace function public.handle_box_deletion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_primary uuid;
begin
  if old.balance = 0 then
    return old;
  end if;

  if old.balance < 0 then
    raise exception 'La caja tiene saldo negativo: déjala en cero antes de eliminarla'
      using errcode = 'P0001', detail = 'NEGATIVE_BALANCE';
  end if;

  if old.is_primary then
    raise exception 'Primero marca otra caja como principal para no perder este dinero'
      using errcode = 'P0001', detail = 'PRIMARY_HAS_BALANCE';
  end if;

  select id into v_primary from public.boxes
   where user_id = old.user_id and is_primary
   for update;

  if v_primary is null then
    raise exception 'Primero marca una caja como principal para no perder este dinero'
      using errcode = 'P0001', detail = 'PRIMARY_REQUIRED';
  end if;

  -- from_box_id queda en null al borrarse la caja: la app muestra "Caja eliminada".
  insert into public.transfers (id, user_id, from_box_id, to_box_id, direction, amount)
  values (gen_random_uuid(), old.user_id, old.id, v_primary, 'withdrawal', old.balance);

  perform set_config('mero.balance_adjustment', '1', true);
  update public.boxes set balance = balance + old.balance, updated_at = now()
   where id = v_primary;
  perform set_config('mero.balance_adjustment', '', true);

  return old;
end;
$$;

revoke all on function public.handle_box_deletion() from public, anon, authenticated;

drop trigger if exists trg_handle_box_deletion on public.boxes;
create trigger trg_handle_box_deletion
  before delete on public.boxes
  for each row execute function public.handle_box_deletion();

-- 4) El filtro de meses de Transacciones incluye los meses con solo movimientos entre cajas.
create or replace function public.months_with_transactions(from_date date)
returns setof text
language sql
stable
security invoker
set search_path = public
as $$
  select to_char(t.date, 'YYYY-MM') from public.transactions t where t.date >= from_date
  union
  select to_char(f.date, 'YYYY-MM') from public.transfers f where f.date >= from_date
  order by 1 desc;
$$;

commit;
