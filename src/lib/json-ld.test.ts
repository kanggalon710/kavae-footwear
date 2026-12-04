import { test } from "node:test";
import assert from "node:assert/strict";
import { jsonLd } from "./json-ld.ts";

test("jsonLd escapes angle brackets so </script> cannot break out", () => {
  const evil = { name: "</script><img src=x onerror=alert(1)>" };
  const out = jsonLd(evil);
  assert.ok(!out.includes("<"));
  assert.deepEqual(JSON.parse(out), evil);
});
