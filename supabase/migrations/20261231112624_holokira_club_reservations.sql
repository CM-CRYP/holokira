alter table public.hk_offers add column member uuid references auth.users on delete set null, add column counter numeric(10,2) check(counter>0);
alter table public.reservations add column member uuid references auth.users on delete set null, add column coupon text;
alter table public.japan_requests add column member uuid references auth.users on delete set null;
create function private.hk_buyer() returns trigger language plpgsql set search_path='' as $$begin new.member:=auth.uid();return new;end$$;
create trigger identify before insert on public.hk_offers for each row execute function private.hk_buyer();
create index on public.hk_offers(member);
create trigger identify before insert on public.reservations for each row execute function private.hk_buyer();
create index on public.reservations(member);
create trigger identify before insert on public.japan_requests for each row execute function private.hk_buyer();
create index on public.japan_requests(member);
alter policy submit_offer on public.hk_offers with check(stage='Nouvelle' and counter is null and exists(select 1 from public.cards c where c.id=card_id and c.stock>0 and c.status='available'));
create table public.hk_club(member uuid primary key default auth.uid() references auth.users on delete cascade, album text[] default '{}' check(cardinality(album)<=3000), wishes text[] default '{}' check(cardinality(wishes)<=3000), wanted text default '' check(length(wanted)<=1500),alerts boolean default false,reminder boolean default false, basket text[] default '{}' check(cardinality(basket)<=200),changed timestamptz default now());
create table public.hk_codes(code text primary key check(code ~ '^[A-Z0-9_-]{3,30}$'),rate int not null check(rate between 1 and 99),active boolean default true);
create table public.hk_sales(id uuid primary key default gen_random_uuid(),card_id text not null references public.cards on delete cascade,price numeric(10,2) not null check(price>0),day date not null check(day<=current_date),source text not null check(source like 'https://%'),condition text not null, unique(card_id,source));
create table public.hk_reviews(order_id text primary key references public.reservations on delete cascade, stars int not null check(stars between 1 and 5),body text not null check(length(body) between 2 and 600),published boolean default false);
alter table public.hk_codes enable row level security;
revoke all on public.hk_codes from public,anon,authenticated;
grant select,insert,update,delete on public.hk_codes to authenticated;
create policy manage on public.hk_codes for all to authenticated using ((select public.is_current_user_admin()));
alter table public.hk_sales enable row level security;
revoke all on public.hk_sales from public,anon,authenticated;
grant select,insert,update,delete on public.hk_sales to authenticated;
create policy manage on public.hk_sales for all to authenticated using ((select public.is_current_user_admin()));
alter table public.hk_reviews enable row level security;
revoke all on public.hk_reviews from public,anon,authenticated;
grant select,insert,update,delete on public.hk_reviews to authenticated;
create policy manage on public.hk_reviews for all to authenticated using ((select public.is_current_user_admin()));
alter table public.hk_club enable row level security;
revoke all on public.hk_club from public,anon,authenticated;
grant select,insert,update,delete on public.hk_club to authenticated;
create policy manage on public.hk_club for all to authenticated using ((select public.is_current_user_admin()));
create policy personal on public.hk_club for all to authenticated using(member=(select auth.uid()));
grant select on public.hk_sales to anon;
create policy read_sales on public.hk_sales for select to anon,authenticated using(true);
create function public.hk_rate(token text) returns integer language sql stable security definer set search_path='' as $$select coalesce((select rate from public.hk_codes where code=upper(trim(token)) and active),0)$$;
create function public.hk_account() returns jsonb language sql stable security definer set search_path='' as $$
select jsonb_build_object('orders',(select jsonb_agg(jsonb_build_object('id',r.id,'total',r.total,'status',r.status,'day',r.created_at,'tracking',s.tracking,'carrier',s.carrier,'stage',s.stage,'reviewed',v.order_id is not null,'items',(select jsonb_agg(i.card_id) from public.reservation_items i where i.reservation_id=r.id)) order by r.created_at desc) from public.reservations r left join public.hk_shipping s on s.order_id=r.id left join public.hk_reviews v on v.order_id=r.id where r.member=auth.uid()),
'offers',(select jsonb_agg(jsonb_build_object('card',card_id,'amount',amount,'counter',counter,'stage',stage) order by created_at desc) from public.hk_offers where member=auth.uid()),
'japan',(select jsonb_agg(jsonb_build_object('name',card_list,'token',private_token,'status',status)) from public.japan_requests where member=auth.uid()))$$;
create function public.hk_can_review(oid text) returns boolean language sql stable security definer set search_path='' as $$select exists(select from public.reservations where id=oid and member=auth.uid() and status='Terminée')$$;
create policy purchased on public.hk_reviews for insert to authenticated with check(published=false and public.hk_can_review(order_id));
create function public.hk_testimonials() returns table(stars integer,body text) language sql stable security definer set search_path='' as $$select v.stars,v.body from public.hk_reviews v join public.reservations r on r.id=v.order_id where published and r.status='Terminée' order by r.created_at desc limit 30$$;
revoke execute on function public.hk_rate(text) from public,anon;grant execute on function public.hk_rate(text) to authenticated,anon;
revoke execute on function public.hk_account() from public,anon;grant execute on function public.hk_account() to authenticated;
revoke execute on function public.hk_can_review(text) from public,anon;grant execute on function public.hk_can_review(text) to authenticated;
revoke execute on function public.hk_testimonials() from public,anon;grant execute on function public.hk_testimonials() to authenticated,anon;
CREATE OR REPLACE FUNCTION public.create_reservation(reservation_payload jsonb, reservation_items_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  promo text:=nullif(upper(trim(reservation_payload->>'coupon')),'');
  pct integer:=public.hk_rate(promo);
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

  if promo is not null and pct=0 then raise exception 'Code invalide';end if;
  calculated_total := round(calculated_total * (100-greatest(pct,case when calculated_items>=5 then 10 when calculated_items>=3 then 5 else 0 end))/100,2);
  update public.reservations
  set coupon=promo,total = calculated_total, items_count = calculated_items
  where id = reservation_id;
  return jsonb_build_object('id', reservation_id, 'total', calculated_total, 'items', calculated_items, 'reservedUntil', reservation_deadline, 'lines', result_lines);
end;
$function$
;
