const REQUIRED_FIXTURE_ENV = [
  "RUBI_QA_STORY_PRODUCT_ID",
  "RUBI_QA_STORY_TITLE",
  "RUBI_QA_RIGHTS_PRODUCT_ID",
  "RUBI_QA_RIGHTS_STORY_TITLE",
  "RUBI_QA_APPROVED_STORY_PRODUCT_ID",
  "RUBI_QA_APPROVED_STORY_TITLE",
  "RUBI_QA_APPROVED_STORY_PRODUCT_TITLE",
  "RUBI_QA_STALE_STORY_TITLE",
  "RUBI_QA_INACTIVE_PRODUCT_PRODUCT_ID",
  "RUBI_QA_INACTIVE_PRODUCT_STORY_TITLE",
  "RUBI_QA_INACTIVE_SUPPLIER_PRODUCT_ID",
  "RUBI_QA_INACTIVE_SUPPLIER_STORY_TITLE",
];

const REQUIRED_CREDENTIAL_ENV = [
  "RUBI_QA_MASTER_EMAIL",
  "RUBI_QA_MASTER_PASSWORD",
  "RUBI_QA_CONSUMER_EMAIL",
  "RUBI_QA_CONSUMER_PASSWORD",
];

const REQUIRED_FIXTURE_UUID_ENV = [
  "RUBI_QA_STORY_PRODUCT_ID",
  "RUBI_QA_RIGHTS_PRODUCT_ID",
  "RUBI_QA_APPROVED_STORY_PRODUCT_ID",
  "RUBI_QA_INACTIVE_PRODUCT_PRODUCT_ID",
  "RUBI_QA_INACTIVE_SUPPLIER_PRODUCT_ID",
];

const REQUIRED_EMAIL_ENV = [
  "RUBI_QA_MASTER_EMAIL",
  "RUBI_QA_CONSUMER_EMAIL",
];

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CHECKOUT_HOST_PATTERN = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function resolveRubiCheckoutAllowedHosts(env = process.env) {
  const raw = env.RUBI_QA_CHECKOUT_ALLOWED_HOSTS;
  if (!raw?.trim()) throw new Error("RUBI_QA_CHECKOUT_ALLOWED_HOSTS must list exact approved checkout hostnames.");
  const hosts = raw.split(",").map((host) => host.trim().toLowerCase());
  if (hosts.some((host) => !host || !CHECKOUT_HOST_PATTERN.test(host))) {
    throw new Error("Checkout allowlist must contain exact DNS hostnames only; URLs, ports and wildcards are not allowed.");
  }
  if (new Set(hosts).size !== hosts.length) throw new Error("Checkout allowlist must not contain duplicate hostnames.");
  return hosts;
}

export function resolveRubiStagingTarget(env = process.env) {
  if (env.RUBI_STAGING_CONFIRMATION !== "I_CONFIRM_DISPOSABLE_STAGING") {
    throw new Error("Explicit disposable-staging confirmation is required.");
  }
  if (env.RUBI_STAGING_ALLOW_MUTATING_FIXTURES !== "YES_DISPOSABLE_STAGING_FIXTURES_ONLY") {
    throw new Error("The staging environment has not authorized mutation of disposable Story fixtures.");
  }

  const rawTarget = env.RUBI_STAGING_BASE_URL;
  if (!rawTarget) throw new Error("RUBI_STAGING_BASE_URL is required.");

  let target;
  try {
    target = new URL(rawTarget);
  } catch {
    throw new Error("RUBI_STAGING_BASE_URL must be a valid absolute URL.");
  }

  if (target.protocol !== "https:") {
    throw new Error("Story staging E2E requires HTTPS.");
  }
  if (target.username || target.password || target.search || target.hash || target.pathname !== "/") {
    throw new Error("Staging URL must be an origin only, without credentials, path, query or fragment.");
  }

  const host = target.hostname.toLowerCase();
  const labels = host.split(".");
  const hasNonProductionLabel = labels.some((label) => /(^|[-])(staging|preview|qa|test|dev)([-]|$)/.test(label));
  const hasProductionLabel = labels.some((label) => /(^|[-])(prod|production|live)([-]|$)/.test(label));
  if (!hasNonProductionLabel || hasProductionLabel) {
    throw new Error("Target hostname must explicitly identify a non-production staging, preview, QA, test or dev environment.");
  }

  if (!env.RUBI_STAGING_ALLOWED_ORIGIN || env.RUBI_STAGING_ALLOWED_ORIGIN !== target.origin) {
    throw new Error("RUBI_STAGING_ALLOWED_ORIGIN must exactly match the approved HTTPS origin.");
  }

  resolveRubiCheckoutAllowedHosts(env);

  const missing = [...REQUIRED_CREDENTIAL_ENV, ...REQUIRED_FIXTURE_ENV].filter((key) => !env[key]?.trim());
  if (missing.length) {
    throw new Error("Staging Story E2E is missing required isolated credentials/fixtures: " + missing.join(", "));
  }

  const invalidEmails = REQUIRED_EMAIL_ENV.filter((key) => !EMAIL_PATTERN.test(env[key].trim()));
  if (invalidEmails.length) {
    throw new Error("Staging Story E2E has invalid QA email values: " + invalidEmails.join(", "));
  }

  const invalidIds = REQUIRED_FIXTURE_UUID_ENV.filter((key) => !UUID_PATTERN.test(env[key].trim()));
  if (invalidIds.length) {
    throw new Error("Staging Story E2E requires valid UUID fixture identifiers: " + invalidIds.join(", "));
  }

  const fixtureIds = REQUIRED_FIXTURE_UUID_ENV.map((key) => env[key].trim().toLowerCase());
  if (new Set(fixtureIds).size !== fixtureIds.length) {
    throw new Error("Staging Story E2E requires distinct product fixture UUIDs for every gate.");
  }

  return target.origin;
}

/**
 * Enforce the expected browser origin for the selected Story E2E environment.
 * Local tests are loopback-only; hosted tests must match the fully authorized
 * disposable HTTPS staging origin (including its exact port, if any).
 */
export function assertRubiStoryE2EOrigin(actualUrl, mode, env = process.env) {
  let actual;
  try {
    actual = new URL(actualUrl);
  } catch {
    throw new Error("Story E2E browser origin must be a valid absolute URL.");
  }
  if (actual.username || actual.password) {
    throw new Error("Story E2E browser origin must not contain credentials.");
  }

  if (mode === "local") {
    const loopback = ["127.0.0.1", "localhost", "::1"].includes(actual.hostname);
    if (!loopback || actual.protocol !== "http:" || actual.port !== "4173") {
      throw new Error("Local Story E2E must remain on the HTTP loopback app origin at port 4173.");
    }
    return actual.origin;
  }

  if (mode === "staging") {
    const expectedOrigin = resolveRubiStagingTarget(env);
    if (actual.protocol !== "https:" || actual.origin !== expectedOrigin) {
      throw new Error("Hosted Story E2E browser origin must exactly match the authorized HTTPS staging origin.");
    }
    return actual.origin;
  }

  throw new Error("Story E2E target mode must be explicitly set to local or staging.");
}
