create table public.hk_passports(
 card_id text primary key references public.cards(id) on delete cascade,
 year text default '', edition text default '', artist text default '', number text default '', history text default '', rarity text default '', detail text default '', front text default '', back text default '', exclusive boolean default false
);
create table public.hk_costs(card_id text primary key, cost numeric(10,2) not null check(cost>=0));
create table public.hk_shipping(order_id text primary key references public.reservations(id), stage text not null, carrier text, tracking text, expenses numeric(10,2) default 0 check(expenses>=0));
create table public.hk_offers(id uuid primary key default gen_random_uuid(), card_id text not null references public.cards(id) on delete cascade, email text not null check(length(email)<=254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'), amount numeric(10,2) not null check(amount>0 and amount<1000000), created_at timestamptz default now(), stage text default 'Nouvelle');
create table public.hk_activity(day date not null, visitor uuid not null, kind text not null, item text not null, primary key(day,visitor,kind,item));
alter table public.hk_passports enable row level security;
revoke all on public.hk_passports from public,anon,authenticated;
grant select,insert,update,delete on public.hk_passports to authenticated;
create policy manage on public.hk_passports for all to authenticated using ((select public.is_current_user_admin())) with check ((select public.is_current_user_admin()));
alter table public.hk_costs enable row level security;
revoke all on public.hk_costs from public,anon,authenticated;
grant select,insert,update,delete on public.hk_costs to authenticated;
create policy manage on public.hk_costs for all to authenticated using ((select public.is_current_user_admin())) with check ((select public.is_current_user_admin()));
alter table public.hk_shipping enable row level security;
revoke all on public.hk_shipping from public,anon,authenticated;
grant select,insert,update,delete on public.hk_shipping to authenticated;
create policy manage on public.hk_shipping for all to authenticated using ((select public.is_current_user_admin())) with check ((select public.is_current_user_admin()));
alter table public.hk_offers enable row level security;
revoke all on public.hk_offers from public,anon,authenticated;
grant select,insert,update,delete on public.hk_offers to authenticated;
create policy manage on public.hk_offers for all to authenticated using ((select public.is_current_user_admin())) with check ((select public.is_current_user_admin()));
alter table public.hk_activity enable row level security;
revoke all on public.hk_activity from public,anon,authenticated;
grant select,insert,update,delete on public.hk_activity to authenticated;
create policy manage on public.hk_activity for all to authenticated using ((select public.is_current_user_admin())) with check ((select public.is_current_user_admin()));
grant select on public.hk_passports to anon;
create policy read_passport on public.hk_passports for select to anon,authenticated using(true);
grant insert(card_id,email,amount) on public.hk_offers to anon;
create policy submit_offer on public.hk_offers for insert to anon,authenticated with check(stage='Nouvelle' and exists(select 1 from public.cards c where c.id=card_id and c.stock>0 and c.status='available'));
create function public.hk_record(v uuid,k text,i text) returns void language plpgsql security definer set search_path='' as $$
begin
 if k='visit' and i='' or k in ('view','heart') and exists(select 1 from public.cards where id=i) then
 insert into public.hk_activity values ((now() at time zone 'Europe/Paris')::date,v,k,i) on conflict do nothing;
 end if;
end $$;
revoke all on function public.hk_record(uuid,text,text) from public;
grant execute on function public.hk_record(uuid,text,text) to anon,authenticated;
create view public.hk_stats with (security_invoker=true) as
select day,kind,item,count(*) as n from public.hk_activity where day >= (now() at time zone 'Europe/Paris')::date - 29 group by day,kind,item;
revoke all on public.hk_stats from public,anon;
grant select on public.hk_stats to authenticated;
CREATE OR REPLACE FUNCTION public.create_reservation(reservation_payload jsonb, reservation_items_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  reservation_id text := trim(reservation_payload->>'id');
  customer_name text := trim(reservation_payload->>'customer_name');
  customer_email text := lower(trim(reservation_payload->>'customer_email'));
  customer_phone text := nullif(trim(reservation_payload->>'customer_phone'), '');
  customer_message text := trim(reservation_payload->>'customer_message');
  reservation_deadline timestamptz;
  item record;
  current_price numeric(10, 2);
  current_stock integer;
  current_status text;
  calculated_total numeric(10, 2) := 0;
  calculated_items integer := 0;
  result_lines jsonb := '[]'::jsonb;
  current_name text;
begin
  if reservation_payload is null or reservation_items_payload is null then
    raise exception 'Reservation incomplete';
  end if;

  if reservation_id is null or reservation_id !~ '^[A-Za-z0-9_-]{6,100}$' then
    raise exception 'Identifiant de reservation invalide';
  end if;

  if customer_name is null or char_length(customer_name) not between 2 and 120 then
    raise exception 'Nom client invalide';
  end if;

  if customer_email is null or char_length(customer_email) not between 5 and 254 or position('@' in customer_email) <= 1 then
    raise exception 'Adresse e-mail invalide';
  end if;

  if customer_phone is not null and char_length(customer_phone) > 40 then
    raise exception 'Numero de telephone invalide';
  end if;

  if customer_message is null or char_length(customer_message) not between 1 and 2000 then
    raise exception 'Message invalide';
  end if;

  if jsonb_typeof(reservation_items_payload) <> 'array'
    or jsonb_array_length(reservation_items_payload) not between 1 and 20 then
    raise exception 'Liste de cartes invalide';
  end if;

  -- The seller's stored setting controls expiry; visitors cannot extend it.
  select now() + make_interval(hours => greatest(1, least(168,
    coalesce((payload->>'reservationHours')::integer, 48))))
  into reservation_deadline from public.site_settings where id = 'default';
  reservation_deadline := coalesce(reservation_deadline, now() + interval '48 hours');

  insert into public.reservations (
    id,
    customer_name,
    customer_email,
    customer_phone,
    customer_message,
    total,
    items_count,
    status,
    reserved_until,
    private_note,
    email_sent
  ) values (
    reservation_id,
    customer_name,
    customer_email,
    customer_phone,
    customer_message,
    0,
    0,
    'Nouvelle',
    reservation_deadline,
    null,
    false
  );

  for item in
    select card_id, sum(quantity)::integer as quantity
    from jsonb_to_recordset(reservation_items_payload) as x(
      card_id text,
      quantity integer,
      unit_price numeric
    )
    group by card_id
    order by card_id
  loop
    if item.card_id is null or item.quantity is null or item.quantity < 1 or item.quantity > 20 then
      raise exception 'Ligne de reservation invalide';
    end if;

    select price, stock, status, name
    into current_price, current_stock, current_status, current_name
    from public.cards
    where id = item.card_id
    for update;

    if not found then
      raise exception 'Carte introuvable';
    end if;

    if current_status <> 'available' or current_stock < item.quantity then
      raise exception 'Cette carte n est plus disponible';
    end if;

    update public.cards
    set
      status = case when stock - item.quantity > 0 then 'available' else 'reserved' end,
      reserved_until = case when stock - item.quantity > 0 then null else reservation_deadline end,
      stock = stock - item.quantity
    where id = item.card_id;

    insert into public.reservation_items (
      reservation_id,
      card_id,
      quantity,
      unit_price
    ) values (
      reservation_id,
      item.card_id,
      item.quantity,
      current_price
    );

    calculated_total := calculated_total + (current_price * item.quantity);
    calculated_items := calculated_items + item.quantity;
    result_lines := result_lines || jsonb_build_array(jsonb_build_object('id', item.card_id, 'name', current_name, 'qty', item.quantity, 'price', current_price));
  end loop;

  calculated_total := round(calculated_total * case when calculated_items >= 5 then 0.90 when calculated_items >= 3 then 0.95 else 1 end,2);
  update public.reservations
  set total = calculated_total, items_count = calculated_items
  where id = reservation_id;
  return jsonb_build_object('id', reservation_id, 'total', calculated_total, 'items', calculated_items, 'reservedUntil', reservation_deadline, 'lines', result_lines);
end;
$function$
;
