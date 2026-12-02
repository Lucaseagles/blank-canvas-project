import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {rubiVideoCompletionPercent} from "./rubi-video-retention.ts";

const originalSql=readFileSync(new URL("../../supabase/migrations/20261113030000_rubi_variant_video_retention.sql",import.meta.url),"utf8");
const latestSql=readFileSync(new URL("../../supabase/migrations/20261202160000_rubi_video_retention_event_order.sql",import.meta.url),"utf8");
const server=readFileSync(new URL("./rubi-video-retention.functions.ts",import.meta.url),"utf8");

test("completion cohort rate rejects absent and impossible denominators",()=>{
 assert.equal(rubiVideoCompletionPercent(10,9),90);
 assert.equal(rubiVideoCompletionPercent(3,1),33.3);
 assert.equal(rubiVideoCompletionPercent(0,0),null);
 assert.equal(rubiVideoCompletionPercent(2,3),null);
 assert.equal(rubiVideoCompletionPercent(Number.NaN,1),null);
});

test("latest retention SQL orders completion after the user's first start",()=>{
 assert.ok(latestSql.includes("min(e.created_at) filter(where e.event_type in ('video_start','VIDEO_START')) as first_started_at"));
 assert.ok(latestSql.includes("max(e.created_at) filter(where e.event_type in ('video_complete','VIDEO_COMPLETE')) as last_completed_at"));
 assert.ok(latestSql.includes("e.event_type in ('video_start','video_complete','VIDEO_START','VIDEO_COMPLETE')") );
 assert.ok(latestSql.includes("u.last_completed_at>=u.first_started_at"));
 assert.ok(latestSql.includes("u.first_started_at is not null"));
 assert.doesNotMatch(latestSql,/bool_or\s*\(/);
 assert.ok(latestSql.includes("group by e.metadata->>'video_id',e.user_id"));
 assert.ok(latestSql.includes("e.user_id is not null"));
 assert.ok(latestSql.includes("cv.movement_id=p_movement_id"));
 assert.ok(latestSql.includes("cv.status='review'"));
 assert.ok(latestSql.includes("revoke all on function public.rubi_variant_video_retention"));
 assert.ok(latestSql.includes("grant execute on function public.rubi_variant_video_retention(uuid,integer,integer) to service_role"));
});

test("historical migration is preserved and the new migration corrects its order-insensitive rule",()=>{
 assert.ok(originalSql.includes("bool_or(e.event_type='video_start')"));
 assert.ok(originalSql.includes("bool_or(e.event_type='video_complete')"));
 assert.ok(latestSql.includes("first_started_at"));
 assert.ok(latestSql.includes("last_completed_at"));
});

test("server exposes only a bounded aggregate behind the Owner guard",()=>{
 assert.match(server,/requireOwnerRole/);
 assert.match(server,/p_limit:100/);
 assert.match(server,/partial\?null:rubiVideoCompletionPercent/);
 assert.doesNotMatch(server,/\.select\("user_id"|return \{user_id:/);
});
