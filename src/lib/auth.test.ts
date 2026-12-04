import { test } from "node:test";
import assert from "node:assert/strict";
import { buatSesi, verifikasiSesi, kredensialBelumDiatur } from "./auth.ts";
import { hashPassword, verifyPassword } from "./password.ts";
import { catatGagal, detikTerkunci, resetGagal, LOGIN_MAX_GAGAL } from "./rate-limit.ts";

const SECRET = "x".repeat(40);

test("password hash round-trips and rejects wrong, empty and malformed values", () => {
  const stored = hashPassword("pass-for-test-only-1");
  assert.ok(verifyPassword("pass-for-test-only-1", stored));
  assert.ok(!verifyPassword("pass-for-test-only-2", stored));
  assert.ok(!verifyPassword("anything", undefined));
  assert.ok(!verifyPassword("anything", ""));
  assert.ok(!verifyPassword("anything", "scrypt:1:2"));
  assert.ok(!verifyPassword("anything", "plain-text"));
  assert.ok(!stored.includes("$"), "hash must be safe inside .env files");
});

test("no auth secret means no session can be issued or accepted", async () => {
  delete process.env.KAVAE_AUTH_SECRET;
  await assert.rejects(buatSesi());
  assert.equal(await verifikasiSesi("a.b"), false);
  process.env.KAVAE_AUTH_SECRET = "short";
  assert.equal(kredensialBelumDiatur(), true);
});

test("session signed with the secret verifies; tampered one does not", async () => {
  process.env.KAVAE_AUTH_SECRET = SECRET;
  process.env.KAVAE_ADMIN_PASSWORD_HASH = hashPassword("pass-for-test-only-1");
  assert.equal(kredensialBelumDiatur(), false);
  const { token } = await buatSesi();
  assert.equal(await verifikasiSesi(token), true);
  const [payload, sig] = token.split(".");
  assert.equal(await verifikasiSesi(`${payload}.${sig!.slice(0, -2)}AA`), false);
  process.env.KAVAE_AUTH_SECRET = "y".repeat(40);
  assert.equal(await verifikasiSesi(token), false);
});

test("login rate limit locks after the maximum failures and resets on success", () => {
  const key = "ip:test";
  for (let i = 0; i < LOGIN_MAX_GAGAL - 1; i++) catatGagal(key);
  assert.equal(detikTerkunci(key), 0);
  catatGagal(key);
  assert.ok(detikTerkunci(key) > 0);
  resetGagal(key);
  assert.equal(detikTerkunci(key), 0);
});
