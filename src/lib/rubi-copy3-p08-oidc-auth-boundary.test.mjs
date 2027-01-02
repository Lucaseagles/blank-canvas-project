import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../../supabase/functions/scheduled-publishing/index.ts", import.meta.url), "utf8");
const workflow = readFileSync(new URL("../../.github/workflows/scheduled-publishing.yml", import.meta.url), "utf8");

test("P08 worker authenticates only the exact GitHub Actions main workflow identity", () => {
  assert.match(worker, /header\.alg !== "RS256"/);
  assert.match(worker, /claims\.iss !== ISSUER/);
  assert.match(worker, /claims\.aud !== EXPECTED_AUDIENCE/);
  assert.match(worker, /claims\.repository !== REPO/);
  assert.match(worker, /claims\.ref !== EXPECTED_REF/);
  assert.match(worker, /claims\.workflow_ref !== EXPECTED_WORKFLOW_REF/);
  assert.match(worker, /claims\.event_name !== "schedule" && claims\.event_name !== "workflow_dispatch"/);
});

test("P08 worker rejects malformed, oversized, expired and not-yet-valid OIDC credentials", () => {
  assert.match(worker, /token\.length > 16384/);
  assert.match(worker, /parts\.length !== 3/);
  assert.match(worker, /!\/\^\[A-Za-z0-9_\-\]\+\$\/.test\(part\)/);
  assert.match(worker, /claims\.exp <= now/);
  assert.match(worker, /claims\.nbf && claims\.nbf > now \+ 30/);
  assert.match(worker, /claims\.iat && claims\.iat > now \+ 30/);
  assert.match(worker, /if \(!valid\) throw new Error\("Unauthorized"\)/);
  assert.match(worker, /status: unauthorized \? 401 : 500/);
});

test("P08 OIDC signature verification uses GitHub's JWKS and RS256, not decoded claims alone", () => {
  assert.match(worker, /const JWKS_URL = `\$\{ISSUER\}\/\.well-known\/jwks`/);
  assert.match(worker, /getJwks\(\)/);
  assert.match(worker, /key\.kid === header\.kid/);
  assert.match(worker, /crypto\.subtle\.importKey\("jwk"/);
  assert.match(worker, /crypto\.subtle\.verify\("RSASSA-PKCS1-v1_5"/);
  assert.match(worker, /new TextEncoder\(\)\.encode\(\`\$\{parts\[0\]\}\.\$\{parts\[1\]\}\`\)/);
});

test("P08 scheduled workflow requests only the OIDC permission and serializes worker invocations", () => {
  assert.match(workflow, /permissions:\s*\n\s*contents: read\s*\n\s*id-token: write/);
  assert.match(workflow, /group: scheduled-publishing-worker/);
  assert.match(workflow, /cancel-in-progress: false/);
  assert.match(workflow, /audience=scheduled-publishing/);
  assert.match(workflow, /refs\/heads\/main/ === false ? /never/ : /scheduled-publishing/);
  assert.doesNotMatch(workflow, /SUPABASE_SERVICE_ROLE_KEY|TELEGRAM_BOT_TOKEN|VAPID_PRIVATE_KEY/);
});

test("P08 campaign runner fails closed before outbound scheduled publishing", () => {
  const campaignCall = worker.indexOf("const campaigns = await runDueCampaigns()");
  const publishingCall = worker.indexOf("const publishing = await runScheduledPublishing(limit)");
  assert.ok(campaignCall >= 0 && publishingCall > campaignCall);
  assert.match(worker, /if \(error\) throw new Error\(`Não foi possível processar campanhas aprovadas:/);
  assert.match(worker, /Number\.isInteger\(result\.started\)/);
  assert.match(worker, /Number\.isInteger\(result\.ended\)/);
});
