-- ============ 1. РОЛИ И ПРОФИЛИ ============
create extension if not exists pg_trgm;

do $$ begin
  create type public.user_role as enum ('customer', 'manager', 'admin');
exception when duplicate_object then null;
end $$;

create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  role        public.user_role not null default 'customer',
  is_blocked  boolean not null default false,
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('manager','admin') and not is_blocked
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and not is_blocked
  );
$$;

create or replace function public.protect_profile_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null
     and (new.role is distinct from old.role or new.is_blocked is distinct from old.is_blocked)
     and not public.is_admin() then
    raise exception 'Нямаш право да променяш роля или блокиране';
  end if;
  return new;
end; $$;

create trigger protect_profile_columns
before update on public.profiles
for each row execute function public.protect_profile_columns();

alter table public.profiles enable row level security;

create policy "profiles_select" on public.profiles
  for select using (id = auth.uid() or public.is_staff());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin());

-- ============ 2. КАТАЛОГ ============
create table public.categories (
  id          bigint generated always as identity primary key,
  parent_id   bigint references public.categories(id) on delete set null,
  name        text not null,
  slug        text not null unique,
  sort_order  int not null default 0,
  is_active   boolean not null default true
);

create table public.brands (
  id    bigint generated always as identity primary key,
  name  text not null unique,
  slug  text not null unique
);

create table public.products (
  id              bigint generated always as identity primary key,
  sku             text not null unique,
  name            text not null,
  slug            text not null unique,
  model           text,
  brand_id        bigint references public.brands(id) on delete restrict,
  category_id     bigint not null references public.categories(id) on delete restrict,
  description     text,
  price           numeric(10,2) not null check (price >= 0),
  old_price       numeric(10,2) check (old_price is null or old_price > price),
  stock           int not null default 0 check (stock >= 0),
  warranty_months int not null default 24,
  is_active       boolean not null default true,
  is_featured     boolean not null default false,
  sold_count      int not null default 0,
  avg_rating      numeric(2,1) not null default 0,
  reviews_count   int not null default 0,
  created_at      timestamptz not null default now()
);

create index on public.products (category_id);
create index on public.products (brand_id);
create index on public.products using gin (name gin_trgm_ops);

create table public.product_images (
  id          bigint generated always as identity primary key,
  product_id  bigint not null references public.products(id) on delete cascade,
  url         text not null,
  sort_order  int not null default 0,
  is_main     boolean not null default false
);

create table public.product_specs (
  id          bigint generated always as identity primary key,
  product_id  bigint not null references public.products(id) on delete cascade,
  name        text not null,
  value       text not null,
  sort_order  int not null default 0
);
create index on public.product_specs (product_id);
create index on public.product_specs (name, value);

-- ============ 3. RLS ЗА КАТАЛОГА ============
alter table public.categories      enable row level security;
alter table public.brands          enable row level security;
alter table public.products        enable row level security;
alter table public.product_images  enable row level security;
alter table public.product_specs   enable row level security;

create policy "cat_read"  on public.categories for select using (is_active or public.is_staff());
create policy "cat_write" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "brand_read"  on public.brands for select using (true);
create policy "brand_write" on public.brands for all using (public.is_admin()) with check (public.is_admin());

create policy "prod_read"   on public.products for select using (is_active or public.is_staff());
create policy "prod_insert" on public.products for insert with check (public.is_staff());
create policy "prod_update" on public.products for update using (public.is_staff());
create policy "prod_delete" on public.products for delete using (public.is_admin());

create policy "img_read" on public.product_images for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.is_active or public.is_staff())));
create policy "img_write" on public.product_images for all
  using (public.is_staff()) with check (public.is_staff());

create policy "spec_read" on public.product_specs for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.is_active or public.is_staff())));
create policy "spec_write" on public.product_specs for all
  using (public.is_staff()) with check (public.is_staff());

-- ============ 4. STORAGE ЗА СНИМКИТЕ ============
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "pimg_read"   on storage.objects for select using (bucket_id = 'product-images');
create policy "pimg_insert" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_staff());
create policy "pimg_update" on storage.objects for update using (bucket_id = 'product-images' and public.is_staff());
create policy "pimg_delete" on storage.objects for delete using (bucket_id = 'product-images' and public.is_staff());

insert into public.categories (name, slug, sort_order) values
  ('Компютри','kompyutri',1), ('Лаптопи','laptopi',2), ('Процесори','procesori',3),
  ('Видео карти','video-karti',4), ('Дънни платки','dunni-platki',5), ('RAM памет','ram-pamet',6),
  ('SSD дискове','ssd-diskove',7), ('HDD дискове','hdd-diskove',8), ('Захранващи блокове','zahranvasti-blokove',9),
  ('Компютърни кутии','kompyutarni-kutii',10), ('Охлаждане','ohlazhdane',11), ('Монитори','monitori',12),
  ('Клавиатури','klaviaturi',13), ('Мишки','mishki',14), ('Слушалки','slushalki',15),
  ('Микрофони','mikrofoni',16), ('Камери','kameri',17), ('Геймърски аксесоари','geymarski-aksesoari',18),
  ('Кабели и адаптери','kabeli-i-adapteri',19), ('Мрежово оборудване','mrezhovo-oborudvane',20);

insert into public.categories (parent_id, name, slug, sort_order)
select (select id from public.categories where slug = 'kompyutri'), v.name, v.slug, v.o
from (values ('Геймърски компютри','geymarski-kompyutri',1),
             ('Офис компютри','ofis-kompyutri',2),
             ('Работни станции','rabotni-stancii',3)) as v(name, slug, o);

grant usage on schema public to anon, authenticated;

-- гостите само четат (политиките от RLS пак решават какво виждат)
grant select on all tables in schema public to anon, authenticated;

-- влезлите потребители могат и да пишат, пак през RLS политиките
grant insert, update, delete on all tables in schema public to authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;

-- права по подразбиране за всички бъдещи таблици (да не се повтаря грешката 42501)
alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;

-- адреси за доставка
create table public.addresses (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  label        text,
  full_name    text not null,
  phone        text not null,
  city         text not null,
  postal_code  text not null,
  address_line text not null,
  is_default   boolean not null default false,
  created_at   timestamptz not null default now()
);
create index on public.addresses (user_id);

-- любими продукти
create table public.favorites (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  bigint not null references public.products(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- промо кодове
create table public.promo_codes (
  id              bigint generated always as identity primary key,
  code            text not null unique,
  discount_type   text not null check (discount_type in ('percent', 'fixed')),
  discount_value  numeric(10,2) not null check (discount_value > 0),
  min_order       numeric(10,2) not null default 0,
  starts_at       timestamptz,
  ends_at         timestamptz,
  max_uses        int,
  used_count      int not null default 0,
  is_active       boolean not null default true
);

-- защита (RLS)
alter table public.addresses   enable row level security;
alter table public.favorites   enable row level security;
alter table public.promo_codes enable row level security;

create policy "addr_own" on public.addresses
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "addr_staff_read" on public.addresses
  for select using (public.is_staff());

create policy "fav_own" on public.favorites
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- промо кодовете не се четат директно от клиента (за да не се разберат всички кодове);
-- проверката им ще става вътре във функцията за поръчка
create policy "promo_admin" on public.promo_codes
  for all using (public.is_admin()) with check (public.is_admin());

-- кодът от прототипа
insert into public.promo_codes (code, discount_type, discount_value)
values ('ALLTECH10', 'percent', 10);

create type public.order_status as enum
  ('new', 'confirmed', 'processing', 'shipped', 'delivered', 'completed', 'cancelled');

create sequence public.order_number_seq start 1001;

create table public.shipping_methods (
  code       text primary key,
  name       text not null,
  price      numeric(10,2) not null default 0,
  free_over  numeric(10,2),
  is_active  boolean not null default true
);

insert into public.shipping_methods (code, name, price, free_over) values
  ('address', 'Доставка до адрес', 7.99, 1000),
  ('office',  'Доставка до офис',  5.49, 1000),
  ('pickup',  'Вземане от магазина', 0, null);

create table public.orders (
  id              bigint generated always as identity primary key,
  order_number    text not null unique default ('AT-' || nextval('public.order_number_seq')),
  user_id         uuid not null references public.profiles(id) on delete restrict,
  status          public.order_status not null default 'new',
  customer_name   text not null,
  phone           text not null,
  email           text not null,
  city            text,
  postal_code     text,
  address_line    text,
  shipping_method text not null references public.shipping_methods(code),
  payment_method  text not null check (payment_method in ('cod', 'bank', 'card')),
  subtotal        numeric(10,2) not null default 0,
  discount        numeric(10,2) not null default 0,
  shipping_cost   numeric(10,2) not null default 0,
  total           numeric(10,2) not null default 0,
  promo_code      text,
  created_at      timestamptz not null default now()
);
create index on public.orders (user_id);
create index on public.orders (status);

create table public.order_items (
  id            bigint generated always as identity primary key,
  order_id      bigint not null references public.orders(id) on delete cascade,
  product_id    bigint references public.products(id) on delete set null,
  product_name  text not null,
  unit_price    numeric(10,2) not null,
  quantity      int not null check (quantity > 0),
  line_total    numeric(10,2) not null
);
create index on public.order_items (order_id);

create table public.payments (
  id        bigint generated always as identity primary key,
  order_id  bigint not null references public.orders(id) on delete cascade,
  method    text not null,
  status    text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  amount    numeric(10,2) not null,
  paid_at   timestamptz
);

create table public.deliveries (
  id               bigint generated always as identity primary key,
  order_id         bigint not null references public.orders(id) on delete cascade,
  method           text not null,
  status           text not null default 'pending' check (status in ('pending', 'shipped', 'delivered')),
  tracking_number  text
);

-- защита
alter table public.shipping_methods enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.payments         enable row level security;
alter table public.deliveries       enable row level security;

create policy "ship_read"  on public.shipping_methods for select using (true);
create policy "ship_admin" on public.shipping_methods for all using (public.is_admin()) with check (public.is_admin());

create policy "ord_read"  on public.orders for select using (user_id = auth.uid() or public.is_staff());
create policy "ord_staff_update" on public.orders for update using (public.is_staff());

create policy "oi_read" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())));
create policy "pay_read" on public.payments for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())));
create policy "del_read" on public.deliveries for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())));

-- клиентът не може да създава или пипа поръчки директно, само през функцията create_order
revoke insert, delete on public.orders from authenticated;
revoke update on public.orders from authenticated;
grant update (status) on public.orders to authenticated;   -- персоналът сменя само статуса
revoke insert, update, delete on public.order_items, public.payments, public.deliveries from authenticated;

create or replace function public.create_order(
  p_items           jsonb,   -- [{"product_id": 1, "quantity": 2}, ...]
  p_customer_name   text,
  p_phone           text,
  p_email           text,
  p_city            text,
  p_postal_code     text,
  p_address_line    text,
  p_shipping_method text,
  p_payment_method  text,
  p_promo_code      text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid      uuid := auth.uid();
  v_order_id bigint;
  v_number   text;
  v_subtotal numeric(10,2) := 0;
  v_discount numeric(10,2) := 0;
  v_shipping numeric(10,2) := 0;
  v_total    numeric(10,2);
  v_code     text := upper(trim(coalesce(p_promo_code, '')));
  v_item     record;
  v_prod     record;
  v_promo    record;
  v_ship     record;
begin
  if v_uid is null then
    raise exception 'Трябва да влезеш в профила си';
  end if;
  if exists (select 1 from profiles where id = v_uid and is_blocked) then
    raise exception 'Профилът ти е блокиран';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Количката е празна';
  end if;
  if p_payment_method not in ('cod', 'bank', 'card') then
    raise exception 'Невалиден начин на плащане';
  end if;

  select * into v_ship from shipping_methods where code = p_shipping_method and is_active;
  if not found then
    raise exception 'Невалиден начин на доставка';
  end if;

  if coalesce(trim(p_customer_name), '') = '' or coalesce(trim(p_phone), '') = ''
     or coalesce(trim(p_email), '') = '' then
    raise exception 'Попълни име, телефон и имейл';
  end if;
  if p_shipping_method <> 'pickup'
     and (coalesce(trim(p_city), '') = '' or coalesce(trim(p_address_line), '') = '') then
    raise exception 'Попълни град и адрес за доставка';
  end if;

  insert into orders (user_id, customer_name, phone, email, city, postal_code,
                      address_line, shipping_method, payment_method)
  values (v_uid, trim(p_customer_name), trim(p_phone), trim(p_email), p_city, p_postal_code,
          p_address_line, p_shipping_method, p_payment_method)
  returning id, order_number into v_order_id, v_number;

  for v_item in
    select (t.x->>'product_id')::bigint as product_id,
           sum((t.x->>'quantity')::int)::int as qty
    from jsonb_array_elements(p_items) as t(x)
    group by 1
  loop
    if v_item.qty < 1 or v_item.qty > 100 then
      raise exception 'Невалидно количество';
    end if;

    select id, name, price, stock into v_prod
    from products where id = v_item.product_id and is_active
    for update;

    if not found then
      raise exception 'Продуктът не е намерен';
    end if;
    if v_prod.stock < v_item.qty then
      raise exception 'Няма достатъчна наличност за: %', v_prod.name;
    end if;

    update products
    set stock = stock - v_item.qty, sold_count = sold_count + v_item.qty
    where id = v_prod.id;

    insert into order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
    values (v_order_id, v_prod.id, v_prod.name, v_prod.price, v_item.qty, v_prod.price * v_item.qty);

    v_subtotal := v_subtotal + v_prod.price * v_item.qty;
  end loop;

  if v_code <> '' then
    select * into v_promo from promo_codes
    where upper(code) = v_code and is_active
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at >= now())
      and (max_uses is null or used_count < max_uses)
    for update;

    if not found then
      raise exception 'Невалиден или изтекъл промо код';
    end if;
    if v_subtotal < v_promo.min_order then
      raise exception 'Минималната сума за този код е %', v_promo.min_order;
    end if;

    v_discount := case
      when v_promo.discount_type = 'percent'
        then round(v_subtotal * v_promo.discount_value / 100, 2)
      else least(v_promo.discount_value, v_subtotal)
    end;

    update promo_codes set used_count = used_count + 1 where id = v_promo.id;
  end if;

  v_shipping := case
    when v_ship.free_over is not null and (v_subtotal - v_discount) >= v_ship.free_over then 0
    else v_ship.price
  end;
  v_total := v_subtotal - v_discount + v_shipping;

  update orders
  set subtotal = v_subtotal, discount = v_discount, shipping_cost = v_shipping,
      total = v_total, promo_code = nullif(v_code, '')
  where id = v_order_id;

  insert into payments (order_id, method, amount) values (v_order_id, p_payment_method, v_total);
  insert into deliveries (order_id, method) values (v_order_id, p_shipping_method);

  return jsonb_build_object('id', v_order_id, 'order_number', v_number, 'total', v_total);
end;
$$;

revoke all on function public.create_order(jsonb, text, text, text, text, text, text, text, text, text)
  from public, anon;
grant execute on function public.create_order(jsonb, text, text, text, text, text, text, text, text, text)
  to authenticated;

create table public.reviews (
  id             bigint generated always as identity primary key,
  product_id     bigint not null references public.products(id) on delete cascade,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  reviewer_name  text,
  rating         int not null check (rating between 1 and 5),
  title          text,
  body           text,
  is_hidden      boolean not null default false,
  created_at     timestamptz not null default now(),
  unique (product_id, user_id)          -- един отзив на потребител за продукт
);
create index on public.reviews (product_id);

-- попълва името на автора и пази полетата, които не трябва да се сменят
create or replace function public.reviews_before_write()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.reviewer_name := coalesce(
      (select nullif(split_part(full_name, ' ', 1), '') from profiles where id = new.user_id),
      'Клиент');
    new.is_hidden := false;
  else
    new.user_id       := old.user_id;
    new.product_id    := old.product_id;
    new.reviewer_name := old.reviewer_name;
    if new.is_hidden is distinct from old.is_hidden
       and auth.uid() is not null and not public.is_staff() then
      raise exception 'Нямаш право да скриваш отзиви';
    end if;
  end if;
  return new;
end; $$;

create trigger reviews_before_write
before insert or update on public.reviews
for each row execute function public.reviews_before_write();

-- автоматичен среден рейтинг и брой оценки в products
create or replace function public.refresh_product_rating()
returns trigger language plpgsql security definer set search_path = public as $$
declare pid bigint := coalesce(new.product_id, old.product_id);
begin
  update products set
    avg_rating = coalesce((select round(avg(rating)::numeric, 1)
                           from reviews where product_id = pid and not is_hidden), 0),
    reviews_count = (select count(*) from reviews where product_id = pid and not is_hidden)
  where id = pid;
  return null;
end; $$;

create trigger reviews_refresh_rating
after insert or update or delete on public.reviews
for each row execute function public.refresh_product_rating();

-- разпределение на оценките (72% / 18% ... от документа)
create view public.product_rating_stats with (security_invoker = true) as
select product_id, rating, count(*)::int as cnt
from public.reviews
where not is_hidden
group by product_id, rating;

-- защита
alter table public.reviews enable row level security;

create policy "rev_read" on public.reviews
  for select using (not is_hidden or user_id = auth.uid() or public.is_staff());

-- отзив само ако продуктът е в доставена или завършена поръчка на потребителя
create policy "rev_insert" on public.reviews
  for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.orders o
      join public.order_items oi on oi.order_id = o.id
      where o.user_id = auth.uid()
        and oi.product_id = reviews.product_id
        and o.status in ('delivered', 'completed')
    )
  );

create policy "rev_update_own"   on public.reviews
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "rev_update_staff" on public.reviews
  for update using (public.is_staff());
create policy "rev_delete"       on public.reviews
  for delete using (user_id = auth.uid() or public.is_staff());

create table public.notifications (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  type        text not null,
  title       text not null,
  body        text,
  link        text,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on public.notifications (user_id, is_read, created_at desc);

alter table public.notifications enable row level security;

create policy "notif_read"   on public.notifications for select using (user_id = auth.uid());
create policy "notif_update" on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notif_delete" on public.notifications for delete using (user_id = auth.uid());

-- клиентът може само да маркира като прочетено, не да създава известия
revoke insert, update on public.notifications from authenticated;
grant update (is_read) on public.notifications to authenticated;

-- известие към целия персонал
create or replace function public.notify_staff(p_type text, p_title text, p_body text, p_link text)
returns void language sql security definer set search_path = public as $$
  insert into notifications (user_id, type, title, body, link)
  select id, p_type, p_title, p_body, p_link
  from profiles where role in ('manager', 'admin') and not is_blocked;
$$;
revoke all on function public.notify_staff(text, text, text, text) from public, anon, authenticated;

-- нова поръчка: известие за клиента и за персонала
create or replace function public.trg_order_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications (user_id, type, title, body, link)
  values (new.user_id, 'order', 'Поръчката е приета',
          'Поръчка ' || new.order_number || ' е създадена успешно.', '/orders/' || new.id);
  perform public.notify_staff('order', 'Нова поръчка',
          new.order_number || ' – ' || new.customer_name, '/admin/orders/' || new.id);
  return new;
end; $$;

create trigger orders_created after insert on public.orders
for each row execute function public.trg_order_created();

-- промяна на статуса: известие за клиента (+ връщане на наличност при отказ)
create or replace function public.trg_order_status_changed()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_label text;
begin
  if new.status is distinct from old.status then
    v_label := case new.status
      when 'new' then 'Нова'
      when 'confirmed' then 'Потвърдена'
      when 'processing' then 'В обработка'
      when 'shipped' then 'Изпратена'
      when 'delivered' then 'Доставена'
      when 'completed' then 'Завършена'
      when 'cancelled' then 'Отказана'
    end;

    insert into notifications (user_id, type, title, body, link)
    values (new.user_id, 'order_status', 'Промяна на статуса',
            'Поръчка ' || new.order_number || ' е със статус: ' || v_label, '/orders/' || new.id);

    if new.status = 'cancelled' and old.status <> 'cancelled' then
      update products p
      set stock = p.stock + oi.quantity,
          sold_count = greatest(p.sold_count - oi.quantity, 0)
      from order_items oi
      where oi.order_id = new.id and oi.product_id = p.id;
    end if;
  end if;
  return new;
end; $$;

create trigger orders_status_changed after update of status on public.orders
for each row execute function public.trg_order_status_changed();

-- ниска наличност
create or replace function public.trg_low_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.stock <= 5 and old.stock > 5 then
    perform public.notify_staff('stock', 'Ниска наличност',
            new.name || ' – остават ' || new.stock || ' бр.', '/admin/products/' || new.id);
  end if;
  return new;
end; $$;

create trigger products_low_stock after update of stock on public.products
for each row execute function public.trg_low_stock();

-- нов отзив
create or replace function public.trg_new_review()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.notify_staff('review', 'Нов отзив',
          'Нов отзив с ' || new.rating || ' ★', '/admin/reviews');
  return new;
end; $$;

create trigger reviews_new after insert on public.reviews
for each row execute function public.trg_new_review();

-- нов потребител (само за админите)
create or replace function public.trg_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications (user_id, type, title, body, link)
  select id, 'user', 'Нова регистрация', coalesce(new.full_name, 'Нов потребител'), '/admin/users'
  from profiles where role = 'admin' and id <> new.id;
  return new;
end; $$;

create trigger profiles_new after insert on public.profiles
for each row execute function public.trg_new_user();

-- известията да се обновяват на живо (за иконката със звънеца)
alter publication supabase_realtime add table public.notifications;
