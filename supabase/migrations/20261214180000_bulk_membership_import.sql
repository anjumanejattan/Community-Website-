alter table public.memberships
  alter column house_no drop not null,
  alter column street drop not null,
  alter column town_city drop not null,
  alter column native_village drop not null,
  alter column native_tehsil drop not null,
  alter column native_district drop not null,
  alter column native_province drop not null,
  alter column ref1_name drop not null,
  alter column ref1_unit drop not null,
  alter column ref2_name drop not null,
  alter column ref2_unit drop not null;

create or replace function public.assign_membership_number()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  if new.status = 'approved' then
    if new.assigned_unit_id is null then
      raise exception 'An assigned unit is required before approval';
    end if;
    if new.member_no is null or btrim(new.member_no) = '' then
      new.member_no := 'AFBJ-' || lpad(nextval('public.membership_number_seq')::text, 5, '0');
    end if;
    new.approved_at := coalesce(new.approved_at, now());
  end if;
  return new;
end;
$function$;

create or replace function public.handle_membership_approval()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  if new.status = 'approved' then
    if new.assigned_unit_id is null then
      raise exception 'An assigned unit is required before approval';
    end if;
    if new.member_no is null or btrim(new.member_no) = '' then
      new.member_no := 'AFBJ-' || lpad(nextval('public.membership_number_seq')::text, 5, '0');
    end if;
    if new.approved_at is null then
      new.approved_at := now();
    end if;
  end if;
  return new;
end;
$function$;
