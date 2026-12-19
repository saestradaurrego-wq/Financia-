import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("el manifiesto identifica Financia como aplicación instalable", async () => {
  const manifest = JSON.parse(await read("../manifest.webmanifest"));
  assert.equal(manifest.name, "Financia — Finanzas personales");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  assert.ok(manifest.icons.some(icon => icon.src === "/icon.svg"));
});

test("la interfaz enlaza el manifiesto y registra el service worker", async () => {
  const html = await read("../index.html");
  assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(html, /serviceWorker\.register\("\/sw\.js"\)/);
  assert.match(html, /location\.protocol === "https:"/);
});

test("el service worker solo guarda la pantalla pública sin conexión", async () => {
  const worker = await read("../sw.js");
  assert.match(worker, /cache\.add\(OFFLINE_URL\)/);
  assert.match(worker, /event\.request\.mode !== "navigate"/);
  assert.match(worker, /event\.request\.method !== "GET"/);
  assert.doesNotMatch(worker, /cache\.put\(/);
  assert.doesNotMatch(worker, /caches\.match\(event\.request\)/);
});

test("la pantalla sin conexión advierte que no muestra datos financieros", async () => {
  const offline = await read("../offline.html");
  assert.match(offline, /saldos y movimientos no se almacenan/i);
});
