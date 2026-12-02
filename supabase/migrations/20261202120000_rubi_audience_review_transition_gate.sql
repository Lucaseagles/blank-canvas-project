-- Sprint 378: only the exact, latest Master-reviewed evidence version may enter editorial review.
-- Backfill existing immutable decisions in timestamp/UUID order, then use a
-- sequence so newly appended decisions always have an unambiguous total order.
alter table public.rubi_audience_evidence_reviews
 add column if not exists decision_sequence bigint;
create sequence if not exists public.rubi_audience_evidence_reviews_decision_sequence_seq;
-- Backfill is a one-time migration operation; temporarily suspend the
-- append-only trigger, then restore it before the migration completes.
alter table public.rubi_audience_evidence_reviews
 disable trigger rubi_audience_review_immutable_trg;
with ranked as (
 select id,row_number() over(order by created_at,id) as sequence_value
 from public.rubi_audience_evidence_reviews
 where decision_sequence is null
)
update public.rubi_audience_evidence_reviews r
 set decision_sequence=ranked.sequence_value
 from ranked where r.id=ranked.id;
alter table public.rubi_audience_evidence_reviews
 enable trigger rubi_audience_review_immutable_trg;
select setval(
 'public.rubi_audience_evidence_reviews_decision_sequence_seq',
 coalesce((select max(decision_sequence) from public.rubi_audience_evidence_reviews),0)+1,
 false
);
alter table public.rubi_audience_evidence_reviews
 alter column decision_sequence set default nextval('public.rubi_audience_evidence_reviews_decision_sequence_seq'),
 alter column decision_sequence set not null;
alter sequence public.rubi_audience_evidence_reviews_decision_sequence_seq
 owned by public.rubi_audience_evidence_reviews.decision_sequence;
grant usage,select on sequence public.rubi_audience_evidence_reviews_decision_sequence_seq
 to service_role;
create unique index if not exists rubi_audience_evidence_reviews_decision_sequence_uidx
 on public.rubi_audience_evidence_reviews(decision_sequence);
-- The review ledger is documentary; this gate does not claim market validation.
create or replace function public.rubi_guard_audience_review_transition()
returns trigger language plpgsql security invoker set search_path=''
as $guard$
declare
 latest_outcome text;
 latest_snapshot text;
begin
 if tg_op='UPDATE' and old.archived_at is not null
   and new.archived_at is null and new.status='review' then
  -- Restoring a historical snapshot must not resurrect editorial approval.
  new.status:='draft';
 end if;

 if tg_op='INSERT' then
  if new.status='review' then
   raise exception 'Create movement as draft before requesting editorial review';
  end if;
  return new;
 end if;

 if old.status='review' and new.status='review' then
  if new.product_id is distinct from old.product_id
   or new.name is distinct from old.name
   or new.audience is distinct from old.audience
   or new.buyer_persona is distinct from old.buyer_persona
   or new.problem is distinct from old.problem
   or new.desired_outcome is distinct from old.desired_outcome
   or new.truthful_promise is distinct from old.truthful_promise
   or new.differentiator is distinct from old.differentiator
   or new.narrative is distinct from old.narrative
   or new.evidence_notes is distinct from old.evidence_notes then
   raise exception 'Return movement to draft before editing reviewed content';
  end if;
 end if;

 if new.status='review' and old.status is distinct from 'review' then
  if old.status<>'draft' then
   raise exception 'Only a draft movement can enter editorial review';
  end if;
  if new.product_id is distinct from old.product_id
   or new.name is distinct from old.name
   or new.audience is distinct from old.audience
   or new.buyer_persona is distinct from old.buyer_persona
   or new.problem is distinct from old.problem
   or new.desired_outcome is distinct from old.desired_outcome
   or new.truthful_promise is distinct from old.truthful_promise
   or new.differentiator is distinct from old.differentiator
   or new.narrative is distinct from old.narrative
   or new.evidence_notes is distinct from old.evidence_notes then
   raise exception 'Save movement changes and review that exact revision before requesting editorial review';
  end if;

  select r.outcome,r.evidence_snapshot
   into latest_outcome,latest_snapshot
   from public.rubi_audience_evidence_reviews r
   where r.movement_id=old.id and r.movement_revision=old.revision
   order by r.decision_sequence desc
   limit 1;
  if not found or latest_outcome<>'document_reviewed'
   or latest_snapshot is distinct from old.evidence_notes then
   raise exception 'Current movement revision requires a matching Master document review';
  end if;
 end if;
 return new;
end;
$guard$;

revoke all on function public.rubi_guard_audience_review_transition()
 from public,anon,authenticated;
drop trigger if exists rubi_movements_require_audience_evidence_review
 on public.rubi_movements;
create trigger rubi_movements_require_audience_evidence_review
 before insert or update on public.rubi_movements
 for each row execute function public.rubi_guard_audience_review_transition();

comment on function public.rubi_guard_audience_review_transition() is
 'Fail-closed transition guard: exact latest immutable Master document review is required; this is not market validation.';
