// Usage: node scripts/hash-password.mjs   (reads the password from stdin, prints the hash)
// Put the output in KAVAE_ADMIN_PASSWORD_HASH. Parameters must match src/lib/password.ts.
import { randomBytes, scryptSync } from "node:crypto";

const chunks = [];
for await (const c of process.stdin) chunks.push(c);
const password = Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
if (password.length < 12) {
  console.error("Kata sandi minimal 12 karakter.");
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
console.log(`scrypt:16384:8:1:${salt.toString("hex")}:${hash.toString("hex")}`);
