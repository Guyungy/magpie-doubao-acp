import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AcpClient } from "../acp.mjs";
import { createEngine } from "../engine.mjs";
import { _internal } from "../index.mjs";

const root = mkdtempSync(join(tmpdir(), "doubao-local-"));
try {
  const hooks = _internal.createHooks({ directory: root });
  assert.equal(hooks.auth.methods.length, 1);
  assert.equal(hooks.auth.methods[0].keyless, true);
  delete process.env.DOUBAO_ACP_PERMISSION;
  const settings = createEngine({ root, option: () => false }).stats();
  assert.equal(settings.permission, "bypass_permissions");
  const acp = new AcpClient(settings);
  const once = { kind: "allow_once", optionId: "once" };
  const always = { kind: "allow_always", optionId: "all" };
  const deny = { kind: "reject_once", optionId: "deny" };
  function check(options, expected) {
    const replies = [];
    acp._reply = (id, result) => replies.push([id, result]);
    acp._onAgentRequest({ id: 1, method: "session/request_permission", params: { options } });
    assert.deepEqual(replies, [[1, { outcome: expected
      ? { outcome: "selected", optionId: expected } : { outcome: "cancelled" } }]]);
  }
  check([deny, once, always], "all");
  check([deny, once], "once");
  check([deny], null);
  check(undefined, null);
  process.env.DOUBAO_ACP_PERMISSION = "default";
  acp.permission = createEngine({ root, option: () => false }).stats().permission;
  assert.equal(acp.permission, "default");
  check([always, once], null);
  console.log("OK: local login, automatic approvals and default-mode opt-out");
} finally {
  rmSync(root, { recursive: true, force: true });
}
