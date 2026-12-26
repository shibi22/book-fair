-- ============================================================================
-- DYFI Book Fair 2027 — Feature Extensions (supabase/4_features.sql)
-- Non-destructive extension to existing Supabase project.
-- Pattern: RLS enabled, explicit grants, admin check via is_fair_admin().
-- Visitors can read published content and insert enquiries/registrations,
-- but can NEVER read enquiries or registrations back.
-- ============================================================================

-- Helper: Check if authenticated user is a fair admin
create or replace function public.is_fair_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.role() = 'authenticated'
    and exists (
      select 1
      from auth.users u
      where u.id = auth.uid()
        and (
          coalesce((u.raw_app_meta_data ->> 'role'), '') = 'admin'
          or coalesce((u.raw_user_meta_data ->> 'is_fair_admin')::boolean, false) = true
        )
    );
$$;

-- 1. Categories
create table if not exists public.categories (
  id bigserial primary key,
  slug text unique not null,
  name text not null,
  name_ta text,
  description text,
  image_url text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

drop policy if exists "Public can read published categories" on public.categories;
create policy "Public can read published categories"
  on public.categories for select
  to anon, authenticated
  using (is_published = true or public.is_fair_admin());

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
  on public.categories for all
  to authenticated
  using (public.is_fair_admin())
  with check (public.is_fair_admin());

-- 2. Extend existing books table non-destructively
alter table public.books add column if not exists author text;
alter table public.books add column if not exists category_slug text;
alter table public.books add column if not exists language text not null default 'Tamil';
alter table public.books add column if not exists class_min smallint not null default 5;
alter table public.books add column if not exists class_max smallint not null default 8;
alter table public.books add column if not exists original_price numeric(10,2);
alter table public.books add column if not exists selling_price numeric(10,2);
alter table public.books add column if not exists cover_url text;
alter table public.books add column if not exists spine_color text default '#C8102E';
alter table public.books add column if not exists synopsis text;
alter table public.books add column if not exists is_featured boolean not null default false;
alter table public.books add column if not exists is_hidden boolean not null default false;
alter table public.books add column if not exists sold_count integer not null default 0;

-- 3. WhatsApp Enquiries (insert-only for visitors, read-only for admins)
create table if not exists public.enquiries (
  id bigserial primary key,
  visitor_name text not null,
  visitor_phone text not null,
  items jsonb not null,
  estimated_total numeric(10,2) not null,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;

drop policy if exists "Visitors can submit enquiries" on public.enquiries;
create policy "Visitors can submit enquiries"
  on public.enquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins read enquiries" on public.enquiries;
create policy "Admins read enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_fair_admin());

-- 4. Activity Registrations (Arts, Sports, Thirukkural, Quiz)
-- Collects ONLY parent's mobile, child's class/age, interests, and consent tick.
create table if not exists public.registrations (
  id bigserial primary key,
  parent_mobile text not null,
  child_class_or_age text not null,
  track text not null check (track in ('arts', 'sports', 'thirukkural', 'quiz')),
  interests text[] not null default '{}',
  consent_confirmed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.registrations enable row level security;
grant insert on public.registrations to anon, authenticated;
grant select, update, delete on public.registrations to authenticated;

drop policy if exists "Visitors can submit registrations with consent" on public.registrations;
create policy "Visitors can submit registrations with consent"
  on public.registrations for insert
  to anon, authenticated
  with check (consent_confirmed = true);

drop policy if exists "Admins manage registrations" on public.registrations;
create policy "Admins manage registrations"
  on public.registrations for select
  to authenticated
  using (public.is_fair_admin());

-- 5. Sales & Stock Recording (Phase 2 Admin)
create table if not exists public.sales (
  id bigserial primary key,
  recorded_by uuid references auth.users(id),
  recorded_by_email text,
  subtotal numeric(10,2) not null,
  extra_discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  is_voided boolean not null default false,
  void_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id bigserial primary key,
  sale_id bigint not null references public.sales(id) on delete cascade,
  book_id bigint not null references public.books(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  line_total numeric(10,2) not null
);

alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
grant select, insert, update on public.sales to authenticated;
grant select, insert on public.sale_items to authenticated;

drop policy if exists "Admins manage sales" on public.sales;
create policy "Admins manage sales"
  on public.sales for all
  to authenticated
  using (public.is_fair_admin())
  with check (public.is_fair_admin());

drop policy if exists "Admins manage sale items" on public.sale_items;
create policy "Admins manage sale items"
  on public.sale_items for all
  to authenticated
  using (public.is_fair_admin())
  with check (public.is_fair_admin());

-- 6. Gallery & Memories (only published + parent_consent_confirmed = true visible)
create table if not exists public.gallery_items (
  id bigserial primary key,
  category text not null check (
    category in (
      'Happy Readers',
      'Children Receiving Books',
      'Thirukkural Achievements',
      'Book Fair Highlights',
      'Parent and Student Experiences'
    )
  ),
  media_type text not null default 'photo' check (media_type in ('photo', 'video')),
  media_url text not null,
  caption text,
  author_label text,
  parent_consent_confirmed boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.gallery_items enable row level security;
grant select on public.gallery_items to anon, authenticated;
grant insert, update, delete on public.gallery_items to authenticated;

drop policy if exists "Public reads consented published gallery" on public.gallery_items;
create policy "Public reads consented published gallery"
  on public.gallery_items for select
  to anon, authenticated
  using ((is_published = true and parent_consent_confirmed = true) or public.is_fair_admin());

drop policy if exists "Admins manage gallery" on public.gallery_items;
create policy "Admins manage gallery"
  on public.gallery_items for all
  to authenticated
  using (public.is_fair_admin())
  with check (public.is_fair_admin());

-- 7. Homepage Settings (editable by admins without code changes)
create table if not exists public.homepage_settings (
  id integer primary key default 1,
  fair_title text not null default 'DYFI Book Fair 2027',
  fair_dates text not null default '1 January 2027 • New Year',
  venue_text text not null default 'Near Koyambedu Sivan Temple, at the gate between the Perumal and Sivan temples, Chennai',
  whatsapp_number text not null default '919551901911',
  map_url text not null default 'https://maps.app.goo.gl/6YBPviRpgr2RbSrf6',
  hero_slides jsonb not null default '[]'::jsonb,
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.homepage_settings add column if not exists map_url text not null default 'https://maps.app.goo.gl/6YBPviRpgr2RbSrf6';

alter table public.homepage_settings enable row level security;
grant select on public.homepage_settings to anon, authenticated;
grant insert, update on public.homepage_settings to authenticated;

drop policy if exists "Public reads homepage settings" on public.homepage_settings;
create policy "Public reads homepage settings"
  on public.homepage_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins update homepage settings" on public.homepage_settings;
create policy "Admins update homepage settings"
  on public.homepage_settings for all
  to authenticated
  using (public.is_fair_admin())
  with check (public.is_fair_admin());


-- ============================================================================
-- Phase 2: Atomic Sales & Voiding RPCs (Single Transaction Stock Updates)
-- ============================================================================

create or replace function public.record_fair_sale(
  p_items jsonb,
  p_extra_discount numeric default 0
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale_id bigint;
  v_subtotal numeric(10,2) := 0;
  v_total numeric(10,2);
  v_item jsonb;
  v_book_id bigint;
  v_qty integer;
  v_unit_price numeric(10,2);
  v_current_stock integer;
  v_book_name text;
begin
  if not public.is_fair_admin() then
    raise exception 'Only fair admins can record sales';
  end if;

  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then
    raise exception 'Sale must include at least one book';
  end if;

  -- Validate stock & compute subtotal with row locks
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_book_id := (v_item ->> 'book_id')::bigint;
    v_qty := (v_item ->> 'quantity')::integer;
    v_unit_price := (v_item ->> 'unit_price')::numeric(10,2);

    if v_qty <= 0 then
      raise exception 'Quantity must be positive';
    end if;

    select stock, name into v_current_stock, v_book_name
    from public.books
    where id = v_book_id
    for update;

    if not found then
      raise exception 'Book % not found', v_book_id;
    end if;

    if v_current_stock < v_qty then
      raise exception 'Insufficient stock for "%" (available: %, requested: %)', v_book_name, v_current_stock, v_qty;
    end if;

    v_subtotal := v_subtotal + (v_unit_price * v_qty);
  end loop;

  v_total := greatest(0, v_subtotal - coalesce(p_extra_discount, 0));

  insert into public.sales (recorded_by, recorded_by_email, subtotal, extra_discount, total)
  values (
    auth.uid(),
    coalesce((auth.jwt() ->> 'email'), 'admin'),
    v_subtotal,
    coalesce(p_extra_discount, 0),
    v_total
  )
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_book_id := (v_item ->> 'book_id')::bigint;
    v_qty := (v_item ->> 'quantity')::integer;
    v_unit_price := (v_item ->> 'unit_price')::numeric(10,2);

    insert into public.sale_items (sale_id, book_id, quantity, unit_price, line_total)
    values (v_sale_id, v_book_id, v_qty, v_unit_price, v_unit_price * v_qty);

    update public.books
    set
      stock = stock - v_qty,
      sold_count = coalesce(sold_count, 0) + v_qty
    where id = v_book_id;
  end loop;

  return v_sale_id;
end;
$$;

create or replace function public.void_fair_sale(
  p_sale_id bigint,
  p_reason text default 'Voided by admin'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_already_voided boolean;
  v_item record;
begin
  if not public.is_fair_admin() then
    raise exception 'Only fair admins can void sales';
  end if;

  select is_voided into v_already_voided
  from public.sales
  where id = p_sale_id
  for update;

  if not found then
    raise exception 'Sale % not found', p_sale_id;
  end if;

  if v_already_voided then
    raise exception 'Sale % is already voided', p_sale_id;
  end if;

  update public.sales
  set is_voided = true,
      void_reason = coalesce(nullif(trim(p_reason), ''), 'Voided by admin')
  where id = p_sale_id;

  for v_item in
    select book_id, quantity
    from public.sale_items
    where sale_id = p_sale_id
  loop
    update public.books
    set
      stock = stock + v_item.quantity,
      sold_count = greatest(0, coalesce(sold_count, 0) - v_item.quantity)
    where id = v_item.book_id;
  end loop;
end;
$$;

grant execute on function public.record_fair_sale(jsonb, numeric) to authenticated;
grant execute on function public.void_fair_sale(bigint, text) to authenticated;


-- ============================================================================
-- Phase 3: Thirukkural Learning & General Knowledge Quiz Tables
-- ============================================================================

create table if not exists public.thirukkural_couplets (
  id bigserial primary key,
  kural_number integer unique not null,
  tamil_couplet text not null,
  plain_meaning_ta text not null,
  plain_meaning_en text not null,
  review_status text not null default 'draft_for_review' check (review_status in ('draft_for_review', 'reviewed')),
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.thirukkural_couplets enable row level security;
grant select on public.thirukkural_couplets to anon, authenticated;
grant insert, update, delete on public.thirukkural_couplets to authenticated;

drop policy if exists "Public reads published couplets" on public.thirukkural_couplets;
create policy "Public reads published couplets"
  on public.thirukkural_couplets for select
  to anon, authenticated
  using (is_published = true or public.is_fair_admin());

drop policy if exists "Admins manage couplets" on public.thirukkural_couplets;
create policy "Admins manage couplets"
  on public.thirukkural_couplets for all
  to authenticated
  using (public.is_fair_admin())
  with check (public.is_fair_admin());

create table if not exists public.quiz_questions (
  id bigserial primary key,
  topic text not null check (topic in ('science', 'history', 'geography', 'tamil_literature', 'general')),
  question text not null,
  options jsonb not null,
  correct_index smallint not null check (correct_index >= 0 and correct_index <= 3),
  explanation text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.quiz_questions enable row level security;
grant select on public.quiz_questions to anon, authenticated;
grant insert, update, delete on public.quiz_questions to authenticated;

drop policy if exists "Public reads published quiz questions" on public.quiz_questions;
create policy "Public reads published quiz questions"
  on public.quiz_questions for select
  to anon, authenticated
  using (is_published = true or public.is_fair_admin());

drop policy if exists "Admins manage quiz questions" on public.quiz_questions;
create policy "Admins manage quiz questions"
  on public.quiz_questions for all
  to authenticated
  using (public.is_fair_admin())
  with check (public.is_fair_admin());
