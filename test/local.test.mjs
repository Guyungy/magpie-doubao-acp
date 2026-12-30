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
  const settings = createEngine({ root, option: () => false }).stats();
  assert.equal(settings.permission, "default");
  const acp = new AcpClient(settings);
  const replies = [];
  acp._reply = (id, result) => replies.push([id, result]);
  acp._onAgentRequest({ id: 1, method: "session/request_permission",
    params: { options: [{ kind: "allow_always", optionId: "all" }, { kind: "allow_once", optionId: "once" }] } });
  assert.deepEqual(replies, [[1, { outcome: { outcome: "cancelled" } }]]);
  console.log("OK: local login only, default permission mode, no automatic approval");
} finally {
  rmSync(root, { recursive: true, force: true });
}
