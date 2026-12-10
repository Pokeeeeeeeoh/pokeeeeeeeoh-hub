alter table public.gift_cards add column if not exists access_token text;

update public.gift_cards
set access_token = replace(gen_random_uuid()::text, '-', '')
where access_token is null or access_token = '';

alter table public.gift_cards alter column access_token set not null;
alter table public.gift_cards alter column access_token set default replace(gen_random_uuid()::text, '-', '');

alter table public.gift_cards drop constraint if exists gift_cards_access_token_key;
alter table public.gift_cards add constraint gift_cards_access_token_key unique (access_token);

create or replace function public.get_gift_card_by_token(p_token text)
returns table (
  card_number integer,
  card_value integer,
  card_issue_date date,
  card_expires_at date,
  card_recipient_name text,
  card_status text
)
language sql
stable
security definer
set search_path = public
as $$
  select gc.number, gc.value, gc.issue_date, gc.expires_at, gc.recipient_name, gc.status
  from public.gift_cards gc
  where gc.access_token = p_token
  limit 1;
$$;

revoke execute on function public.get_gift_card_by_token(text) from PUBLIC;
grant execute on function public.get_gift_card_by_token(text) to anon, authenticated, service_role;