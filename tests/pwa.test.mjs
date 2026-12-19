import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script } from "node:vm";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("el manifiesto identifica Financia como aplicación instalable", async () => {
  const manifest = JSON.parse(await read("../manifest.webmanifest"));
  assert.equal(manifest.name, "Financia — Finanzas personales");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  assert.ok(manifest.icons.some(icon => icon.src === "/icons/icon-192.png" && icon.sizes === "192x192"));
  assert.ok(manifest.icons.some(icon => icon.src === "/icons/icon-512.png" && icon.sizes === "512x512"));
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

test("el service worker no elimina cachés de otras aplicaciones del mismo dominio", async () => {
  const worker = await read("../sw.js");
  assert.match(worker, /key\.startsWith\("financia-"\)/);
});
test("Ajustes ofrece instalación, cierre de sesión y borrado sincronizado", async () => {
  const html = await read("../index.html");
  assert.match(html, /data-act="install-app"/);
  assert.match(html, /data-act="sign-out"/);
  assert.match(html, /await window\.FINANCIA_CLOUD_SAVE\(S\)/);
  assert.match(html, /copia sincronizada de tu cuenta Financia/);
  assert.doesNotMatch(html, /Esta versión funciona sin cuenta/);
  assert.doesNotMatch(html, /Supabase Auth/);
});

test("los scripts integrados de Financia no contienen errores de sintaxis", async () => {
  const html = await read("../index.html");
  const scripts = html.split("<script").slice(1).map(block => {
    const start = block.indexOf(">");
    const end = block.indexOf("</script>");
    return start >= 0 && end > start ? block.slice(start + 1, end) : "";
  }).filter(source => source.trim());
  assert.ok(scripts.length >= 3, "se esperaban los scripts principales de la aplicación");
  scripts.forEach((source, index) => {
    assert.doesNotThrow(() => new Script(source, { filename: "financia-inline-" + index + ".js" }));
  });
});

test("Financia incluye iconos PNG válidos para Android e iOS", async () => {
  const paths = ["../icons/icon-192.png", "../icons/icon-512.png", "../icons/apple-touch-icon.png"];
  for (const path of paths) {
    const data = await readFile(new URL(path, import.meta.url));
    assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", path + " debe ser un PNG válido");
  }
  const html = await read("../index.html");
  assert.match(html, /rel="apple-touch-icon" sizes="180x180"/);
});

test("el aviso de almacenamiento local no contradice la sincronización en la nube", async () => {
  const html = await read("../index.html");
  assert.match(html, /sincronizar tus cambios con tu cuenta en la nube/);
  assert.doesNotMatch(html, /Lo que ingreses se perderá al cerrar la página/);
});
test("los iconos PNG tienen las dimensiones declaradas en el manifiesto", async () => {
  const manifest = JSON.parse(await read("../manifest.webmanifest"));
  for (const icon of manifest.icons) {
    const data = await readFile(new URL(".." + icon.src, import.meta.url));
    assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(data.readUInt32BE(16), Number(icon.sizes.split("x")[0]));
    assert.equal(data.readUInt32BE(20), Number(icon.sizes.split("x")[1]));
  }
  const apple = await readFile(new URL("../icons/apple-touch-icon.png", import.meta.url));
  assert.equal(apple.readUInt32BE(16), 180);
  assert.equal(apple.readUInt32BE(20), 180);
});
