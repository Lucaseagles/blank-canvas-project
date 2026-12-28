-- Copy 2/9: partner video submissions may target only an explicitly granted HUB product.
-- Legacy submissions remain nullable; new application submissions require a product in the server function.
begin;

alter table public.rubi_partner_creator_submissions
  add column if not exists hub_product_id uuid
  references public.hub_products(id) on delete set null;

create index if not exists rubi_creator_submissions_hub_product_idx
  on public.rubi_partner_creator_submissions(hub_product_id)
  where hub_product_id is not null;

comment on column public.rubi_partner_creator_submissions.hub_product_id is
  'Optional for legacy/non-commercial submissions; new Creator Studio submissions bind to a currently granted HUB product.';

create or replace function public.rubi_review_partner_creator_submission(
  p_actor uuid,
  p_submission_id uuid,
  p_decision text,
  p_review_notes text default null
) returns jsonb
language plpgsql
security definer
set search_path=''
as $function$
declare
  submission public.rubi_partner_creator_submissions%rowtype;
  created_video_id uuid;
  linked_product_title text;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles r where r.user_id=p_actor and r.role='owner'
  ) then raise exception 'Owner authorization required'; end if;
  if p_decision is null or p_decision not in ('approve','reject') then raise exception 'Invalid review decision'; end if;
  if char_length(coalesce(p_review_notes,''))>500 then raise exception 'Review note too long'; end if;

  select * into submission
  from public.rubi_partner_creator_submissions
  where id=p_submission_id
  for update;
  if not found then raise exception 'Creator submission not found'; end if;
  if submission.status<>'pending' then raise exception 'Creator submission was already reviewed'; end if;

  if p_decision='approve' then
    if submission.hub_product_id is not null then
      select p.title into linked_product_title
      from public.hub_partner_product_grants grant_row
      join public.hub_products p on p.id=grant_row.product_id
      join public.hub_suppliers supplier on supplier.id=p.supplier_id
      where grant_row.commercial_profile_id=submission.commercial_profile_id
        and grant_row.product_id=submission.hub_product_id
        and grant_row.active=true
        and p.active=true
        and p.checkout_verified=true
        and p.checkout_url is not null
        and p.retail_price>0
        and supplier.active=true
      for share of grant_row,p,supplier;
      if linked_product_title is null then
        raise exception 'The partner product grant or verified product is no longer active';
      end if;
    end if;

    insert into public.videos(title,video_url,thumbnail_url,product_id,status,storage_path,external_url,caption)
    values(
      submission.title,
      coalesce(submission.external_url, 'storage://' || submission.storage_path),
      null,null,'draft',submission.storage_path,submission.external_url,
      nullif(submission.caption,'')
    ) returning id into created_video_id;

    if submission.hub_product_id is not null then
      insert into public.video_products(video_id,source_kind,product_id,hub_product_id,position)
      values(created_video_id,'hub_product',null,submission.hub_product_id,0);
    end if;

    update public.rubi_partner_creator_submissions
      set status='approved',review_notes=nullif(btrim(coalesce(p_review_notes,'')), ''),
          video_id=created_video_id,reviewed_at=now(),reviewed_by=p_actor
      where id=p_submission_id;
  else
    update public.rubi_partner_creator_submissions
      set status='rejected',review_notes=nullif(btrim(coalesce(p_review_notes,'')), ''),
          reviewed_at=now(),reviewed_by=p_actor
      where id=p_submission_id;
  end if;

  insert into public.admin_audit_log(actor_user_id,action_type,entity_type,entity_id,previous_value,new_value)
  values(
    p_actor,
    case when p_decision='approve' then 'RUBI_PARTNER_CREATOR_SUBMISSION_APPROVED' else 'RUBI_PARTNER_CREATOR_SUBMISSION_REJECTED' end,
    'partner_creator_submission',p_submission_id::text,
    jsonb_build_object('status','pending','hub_product_id',submission.hub_product_id),
    public.sanitize_admin_audit_value(jsonb_build_object(
      'status',case when p_decision='approve' then 'approved' else 'rejected' end,
      'video_id',created_video_id,'hub_product_id',submission.hub_product_id,
      'product_title',linked_product_title,
      'review_notes',nullif(btrim(coalesce(p_review_notes,'')), '')
    ))
  );
  return jsonb_build_object('id',p_submission_id,'status',case when p_decision='approve' then 'approved' else 'rejected' end,
    'video_id',created_video_id,'hub_product_id',submission.hub_product_id);
end;
$function$;

revoke all on function public.rubi_review_partner_creator_submission(uuid,uuid,text,text)
  from public,anon,authenticated;
grant execute on function public.rubi_review_partner_creator_submission(uuid,uuid,text,text)
  to service_role;

commit;
