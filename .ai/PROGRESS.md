# PROGRESS - kavae-footwear (newest on top)

## 2026-12-04 - Security audit hardening
**Agent:** claude-sonnet-5-5 (Claude Code) | **Status:** done (not deployed)
**Why:** External security report; panel shipped a default HMAC secret and a default plaintext admin password.
**Changes:** No default secrets (KAVAE_AUTH_SECRET >= 32 chars and KAVAE_ADMIN_PASSWORD_HASH required, login returns 503 otherwise); scrypt hash + timingSafeEqual; login rate limit (5 failures / 15 min per IP and global); JSON-LD escapes "<"; npm audit fix (lockfile, patch/minor only).
**Files:** src/lib/{auth,password,rate-limit,json-ld}.ts, src/app/api/auth/login/route.ts, scripts/hash-password.mjs, tests in src/lib/*.test.ts (npm test).
**Verified:** tsc 0 errors, 5 node:test tests pass, next build OK, login smoke on production build (401 x5, 429, 503 when unset). ESLint is not configured (next lint prompts), so lint was not run.
