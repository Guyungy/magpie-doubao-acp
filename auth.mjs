import { captureCli } from "./acp.mjs";

export async function authStatus({ verify = false, signal } = {}) {
  const r = await captureCli(["auth", "status", ...(verify ? ["--verify"] : [])], { timeoutMs: 30000, signal });
  const out = (r.out + "\n" + r.err).trim();
  const uid = (out.match(/用户 ID：\s*(\d+)/) || [])[1] || "";
  return { loggedIn: r.code === 0 && /登录成功/.test(out), uid, raw: out, code: r.code };
}
