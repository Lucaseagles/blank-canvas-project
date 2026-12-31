import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const profile = readFileSync(new URL("../routes/profile.tsx", import.meta.url), "utf8");

test("P07 profile shows only the signed-in account email and its Auth confirmation state", () => {
  assert.match(profile, /const \[accountEmail, setAccountEmail\] = useState<string \| null>\(null\)/);
  assert.match(profile, /const \[emailConfirmedAt, setEmailConfirmedAt\] = useState<string \| null>\(null\)/);
  assert.match(profile, /session\?\.user\?\.email \?\? null/);
  assert.match(profile, /session\?\.user\?\.email_confirmed_at \?\? null/);
  assert.match(profile, /data\.user\?\.email \?\? null/);
  assert.match(profile, /data\.user\?\.email_confirmed_at \?\? null/);
  assert.match(profile, /E-mail confirmado/);
  assert.match(profile, /E-mail ainda não confirmado/);
  assert.match(profile, /accountEmail \|\| "E-mail não disponível"/);
  assert.doesNotMatch(profile, /profiles"\)\.select\("\*"\)/);
});


test("P07 lets the authenticated consumer explicitly resend their own email confirmation", () => {
  assert.match(profile, /supabase\.auth\.resend\(\{ type: "signup", email: accountEmail \}\)/);
  assert.match(profile, /!emailConfirmedAt && accountEmail/);
  assert.match(profile, /Reenviar confirmação/);
  assert.match(profile, /resendingConfirmation/);
  assert.doesNotMatch(profile, /auth\.resend\(\{ type: "signup", email: [^}]+\}\);\s*$/);
});
