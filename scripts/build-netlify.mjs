import { spawnSync } from "node:child_process";
import { readFile, readdir, mkdir, writeFile, stat } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { loadEnv } from "vite";

const env = { ...loadEnv("production", process.cwd(), ""), ...process.env };
const backendUrl = env.VITE_SUPABASE_URL;
const publicKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!backendUrl || !publicKey) throw new Error("Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Netlify.");
if (publicKey.startsWith("sb_secret_")) throw new Error("A private key cannot be used in VITE_SUPABASE_PUBLISHABLE_KEY.");

const result = spawnSync("bun", ["x", "vite", "build", "--config", "vite.netlify.config.ts"], {
  stdio: "inherit",
  env: { ...process.env, NITRO_PRESET: "netlify" },
});
if (result.status !== 0) process.exit(result.status ?? 1);

// Retain every pointer and URL; vendor the exact CDN bytes into deploy output.
// No image conversion, replacement, or change to Cloud storage is performed.
const assetOrigin = "https://project--bede2f1a-cc36-4151-9aa5-cfd5978f1f43.lovable.app";
for (const file of await readdir("src/assets")) {
  if (!file.endsWith(".asset.json")) continue;
  const pointer = JSON.parse(await readFile(resolve("src/assets", file), "utf8"));
  if (!pointer.url.startsWith("/__l5e/assets-v1/")) throw new Error(`Unsupported asset path: ${file}`);
  const response = await fetch(new URL(pointer.url, assetOrigin), { signal: AbortSignal.timeout(60000) });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) {
    throw new Error(`Original image unavailable: ${file} (${response.status})`);
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength !== pointer.size) throw new Error(`Original image size mismatch: ${file}`);
  const target = resolve("dist", `.${pointer.url}`);
  if (!target.startsWith(`${resolve("dist")}/`)) throw new Error("Invalid asset path");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);
  console.log(`Original asset included: ${file}`);
}
// Snapshot only images referenced by publicly readable products, never orders.
// Existing private-bucket photos can then be served statically without secrets.
const paths = new Set();
let offset = 0;
while (true) {
  const url = new URL("/rest/v1/products", backendUrl);
  url.search = new URLSearchParams({ select: "images", order: "id.asc", limit: "1000", offset: String(offset) }).toString();
  const response = await fetch(url, { headers: { apikey: publicKey }, signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`Public catalog unavailable (${response.status})`);
  const products = await response.json();
  if (!Array.isArray(products)) throw new Error("Invalid catalog response");
  if (products.length === 0) break;
  for (const product of products) for (const path of product.images ?? []) paths.add(path);
  offset += products.length;
}
for (const path of paths) {
  if (/^https?:\/\//.test(path)) continue;
  if (path.split("/").some((part) => part === ".." || !part)) throw new Error("Invalid product image path");
  const storagePath = `/storage/v1/object/authenticated/product-images/${path.split("/").map(encodeURIComponent).join("/")}`;
  const response = await fetch(new URL(storagePath, backendUrl), { headers: { apikey: publicKey }, signal: AbortSignal.timeout(60000) });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) throw new Error(`Product image unavailable (${response.status})`);
  const target = resolve("dist/api/public/img", path);
  if (!target.startsWith(`${resolve("dist/api/public/img")}/`)) throw new Error("Invalid image destination");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, new Uint8Array(await response.arrayBuffer()));
}
console.log(`Existing product image references included: ${paths.size}`);
for (const path of ["dist", ".netlify/functions-internal/server/server.mjs", ".netlify/functions-internal/server/main.mjs", ".netlify/functions-internal/nitro.json"]) {
  await stat(path);
}
console.log("Netlify output verified: dist + .netlify/functions-internal SSR");