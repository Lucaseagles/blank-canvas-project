#!/usr/bin/env bash
set -euo pipefail

: "${SUPABASE_DB_URL:?disposable PostgreSQL connection required}"
: "${RUBI_QA_PARTNER_USER_ID:?approved partner fixture required}"
: "${RUBI_QA_CONSUMER_USER_ID:?consumer fixture required}"
: "${RUBI_QA_APPROVED_STORY_PRODUCT_ID:?approved disposable product required}"

psqlq() { psql "$SUPABASE_DB_URL" -X -A -t -q -v ON_ERROR_STOP=1 "$@"; }

profile_id="$(psqlq -c "select id from public.commercial_profiles where user_id='${RUBI_QA_PARTNER_USER_ID}'::uuid and audience='partner' and status='approved'")"
test -n "$profile_id"

psqlq -c "insert into public.hub_partner_agreements(commercial_profile_id,commission_percent,active) values ('$profile_id',0,true) on conflict(commercial_profile_id) do update set active=true"
psqlq -c "insert into public.hub_partner_product_grants(commercial_profile_id,product_id,active) values ('$profile_id','${RUBI_QA_APPROVED_STORY_PRODUCT_ID}',true) on conflict(commercial_profile_id,product_id) do update set active=true"
code="$(psqlq -c "insert into public.hub_partner_referral_links(commercial_profile_id,product_id,active) values ('$profile_id','${RUBI_QA_APPROVED_STORY_PRODUCT_ID}',true) on conflict(commercial_profile_id,product_id) do update set active=true returning code")"
test -n "$code"

call_rpc() {
  local actor="$1" referral="$2"
  psqlq -c "set role service_role; select public.rubi_bind_partner_customer_acquisition('$actor'::uuid,'$referral'::uuid)::text" | tail -n 1
}

# Race two independent PostgreSQL sessions for the same customer's first-touch.
# This must be the first binding attempt; no DELETE privilege or cleanup is needed.
call_rpc "$RUBI_QA_CONSUMER_USER_ID" "$code" > "$RUNNER_TEMP/rubi-acquisition-race-a.txt" &
pid_a=$!
call_rpc "$RUBI_QA_CONSUMER_USER_ID" "$code" > "$RUNNER_TEMP/rubi-acquisition-race-b.txt" &
pid_b=$!
wait "$pid_a"
wait "$pid_b"
race_a="$(cat "$RUNNER_TEMP/rubi-acquisition-race-a.txt")"
race_b="$(cat "$RUNNER_TEMP/rubi-acquisition-race-b.txt")"
for result in "$race_a" "$race_b"; do
  [[ "$result" == *'"bound": true'* ]]
  [[ "$result" == *'"status": "bound"'* || "$result" == *'"status": "already_bound"'* ]]
done
bound_count=0
already_count=0
[[ "$race_a" == *'"status": "bound"'* ]] && ((bound_count+=1))
[[ "$race_b" == *'"status": "bound"'* ]] && ((bound_count+=1))
[[ "$race_a" == *'"status": "already_bound"'* ]] && ((already_count+=1))
[[ "$race_b" == *'"status": "already_bound"'* ]] && ((already_count+=1))
[[ "$bound_count" == "1" && "$already_count" == "1" ]]

# Repeated requests remain idempotent and preserve the original referral.
repeat="$(call_rpc "$RUBI_QA_CONSUMER_USER_ID" "$code")"
[[ "$repeat" == *'"bound": true'* && "$repeat" == *'"status": "already_bound"'* ]]
count="$(psqlq -c "select count(*) from public.hub_partner_customer_acquisitions where customer_user_id='${RUBI_QA_CONSUMER_USER_ID}'::uuid and referral_link_id=(select id from public.hub_partner_referral_links where code='$code'::uuid)")"
[[ "$count" == "1" ]]
window="$(psqlq -c "select (expires_at-attributed_at between interval '89 days 23 hours' and interval '90 days 1 hour')::text from public.hub_partner_customer_acquisitions where customer_user_id='${RUBI_QA_CONSUMER_USER_ID}'::uuid")"
[[ "$window" == "true" ]]

# Self-referral and inactive links fail closed.
self="$(call_rpc "$RUBI_QA_PARTNER_USER_ID" "$code")"
[[ "$self" == *'"bound": false'* && "$self" == *'"reason": "partner_not_eligible"'* ]]
psqlq -c "update public.hub_partner_referral_links set active=false where code='$code'::uuid" >/dev/null
inactive="$(call_rpc "$RUBI_QA_CONSUMER_USER_ID" "$code")"
[[ "$inactive" == *'"bound": false'* && "$inactive" == *'"reason": "invalid_or_inactive_link"'* ]]
psqlq -c "update public.hub_partner_referral_links set active=true where code='$code'::uuid" >/dev/null

# Database grants must not expose acquisition rows or the binding RPC to clients.
privileges="$(psqlq -c "select has_table_privilege('authenticated','public.hub_partner_customer_acquisitions','select')::text || ':' || has_function_privilege('authenticated','public.rubi_bind_partner_customer_acquisition(uuid,uuid)','execute')::text")"
[[ "$privileges" == "false:false" ]]

# Race two independent PostgreSQL sessions for the same customer first-touch.
psqlq -c "delete from public.hub_partner_customer_acquisitions where customer_user_id='${RUBI_QA_CONSUMER_USER_ID}'::uuid" >/dev/null
call_rpc "$RUBI_QA_CONSUMER_USER_ID" "$code" > "$RUNNER_TEMP/rubi-acquisition-race-a.txt" &
pid_a=$!
call_rpc "$RUBI_QA_CONSUMER_USER_ID" "$code" > "$RUNNER_TEMP/rubi-acquisition-race-b.txt" &
pid_b=$!
wait "$pid_a"
wait "$pid_b"
race_a="$(cat "$RUNNER_TEMP/rubi-acquisition-race-a.txt")"
race_b="$(cat "$RUNNER_TEMP/rubi-acquisition-race-b.txt")"
for result in "$race_a" "$race_b"; do
  [[ "$result" == *'"bound": true'* ]]
  [[ "$result" == *'"status": "bound"'* || "$result" == *'"status": "already_bound"'* ]]
done
count="$(psqlq -c "select count(*) from public.hub_partner_customer_acquisitions where customer_user_id='${RUBI_QA_CONSUMER_USER_ID}'::uuid and referral_link_id=(select id from public.hub_partner_referral_links where code='$code'::uuid)")"
[[ "$count" == "1" ]]
window="$(psqlq -c "select (expires_at-attributed_at between interval '89 days 23 hours' and interval '90 days 1 hour')::text from public.hub_partner_customer_acquisitions where customer_user_id='${RUBI_QA_CONSUMER_USER_ID}'::uuid")"
[[ "$window" == "true" ]]

echo "PASS: PostgreSQL 17 partner acquisition positive/idempotent path, 90-day window, self-referral/inactive-link rejection, client privilege isolation and concurrent first-touch uniqueness."
