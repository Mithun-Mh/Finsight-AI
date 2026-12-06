import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { after, test } from "node:test";

let child;

async function freePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

test("Next.js serves the home page and health endpoint", async () => {
  const port = await freePort();
  child = spawn("pnpm", ["exec", "next", "dev", "--hostname", "127.0.0.1", "--port", String(port)], {
    cwd: new URL("..", import.meta.url),
    stdio: "ignore",
    shell: process.platform === "win32",
  });

  const base = `http://127.0.0.1:${port}`;
  let response;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Next.js exited with ${child.exitCode}`);
    try {
      response = await fetch(`${base}/api/health`);
      if (response.ok) break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  assert.equal(response?.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Financial intelligence workspace/);
});

after(() => {
  if (child && child.exitCode === null) child.kill();
});
