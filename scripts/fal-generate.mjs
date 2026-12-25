#!/usr/bin/env node
/**
 * Generates the opening-cinematic photos with fal.ai (Nano Banana Pro):
 *   public/assets/heikhal-closed.jpg   – the Ark, doors closed
 *   public/assets/heikhal-open.jpg     – the same frame, doors open, light inside
 *
 * Usage:  FAL_KEY=xxxx node scripts/fal-generate.mjs [closed|open|all]
 * The "open" image is made FROM the closed one (edit model) so both line up.
 * After generating, check the door rectangle in data/intro.ts (visit /?introDebug=1).
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const KEY = process.env.FAL_KEY;
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../public/assets");
const which = process.argv[2] || "all";

export const PROMPTS = {
  closed:
    "A majestic synagogue Heikhal (Holy Ark) photographed perfectly straight-on, centered and symmetrical, inside a dim, reverent beit midrash at night. " +
    "Two tall closed doors of dark carved walnut with gilded gold inlay panels stand in the exact center of the frame, occupying the middle quarter of the image width and about half its height, with no curtain covering them. " +
    "The doors are framed by an ornate gold-leaf arch topped with the two tablets of the Ten Commandments and a Keter Torah crown; a warm golden ner tamid lamp hangs above. " +
    "Cream marble columns on both sides, three steps with a deep burgundy carpet in front, soft candlelight, deep navy shadows. " +
    "Cinematic photorealistic photograph, 35mm lens, rich navy and gold palette, quiet and holy atmosphere, no people, no text, no letters.",
  open:
    "The exact same photograph, identical camera angle, framing, lighting and surroundings, but the two doors of the Holy Ark are now swung fully open toward the viewer. " +
    "Inside the ark stand several Torah scrolls in embroidered navy and white velvet mantles and ornate silver cases with silver crowns, bathed in a radiant warm golden-white light glowing from within the ark. " +
    "Soft light spills onto the steps. Everything outside the ark stays unchanged. Photorealistic, cinematic, no people, no text.",
};

async function fal(model, input) {
  const res = await fetch(`https://fal.run/${model}`, {
    method: "POST",
    headers: { Authorization: `Key ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`${model} → ${res.status} ${await res.text()}`);
  return res.json();
}

async function save(result, file) {
  const url = result.images?.[0]?.url;
  if (!url) throw new Error("No image in response: " + JSON.stringify(result).slice(0, 300));
  const buf = url.startsWith("data:")
    ? Buffer.from(url.split(",")[1], "base64")
    : Buffer.from(await (await fetch(url)).arrayBuffer());
  await writeFile(file, buf);
  console.log("✓", path.relative(process.cwd(), file), `${(buf.length / 1024).toFixed(0)} KB`);
}

async function main() {
  if (!KEY) throw new Error("Set FAL_KEY (https://fal.ai/dashboard/keys)");
  await mkdir(OUT, { recursive: true });
  const closed = path.join(OUT, "heikhal-closed.jpg");
  const open = path.join(OUT, "heikhal-open.jpg");
  const common = { aspect_ratio: "16:9", resolution: "2K", num_images: 1, output_format: "jpeg", sync_mode: true };

  if (which === "closed" || which === "all") {
    console.log("→ Generating closed Heikhal…");
    await save(await fal("fal-ai/nano-banana-pro", { prompt: PROMPTS.closed, ...common }), closed);
  }
  if (which === "open" || which === "all") {
    if (!existsSync(closed)) throw new Error("Generate the closed image first");
    console.log("→ Generating open Heikhal from the closed one…");
    const ref = `data:image/jpeg;base64,${(await readFile(closed)).toString("base64")}`;
    await save(await fal("fal-ai/nano-banana-pro/edit", { prompt: PROMPTS.open, image_urls: [ref], ...common }), open);
  }
}

main().catch((e) => {
  console.error("✗", e.message);
  process.exit(1);
});
