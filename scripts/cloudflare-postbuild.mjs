#!/usr/bin/env node
/**
 * Runs after `npm run build`. On Cloudflare Workers Builds (WORKERS_CI is set) it turns the
 * Next.js build into a Cloudflare Worker (.open-next/), so the dashboard's default commands
 *   build:  npm run build      deploy:  npx wrangler deploy
 * work without changes. Elsewhere (Vercel, local) it does nothing.
 */
import { spawnSync } from "node:child_process";

if (!process.env.WORKERS_CI && !process.env.OPENNEXT_CLOUDFLARE) process.exit(0);
// `opennextjs-cloudflare build` runs `npm run build` itself (with NEXT_PRIVATE_STANDALONE set):
// in that case it bundles the Worker afterwards, so there is nothing to do here.
if (process.env.NEXT_PRIVATE_STANDALONE === "true") process.exit(0);

const r = spawnSync("npx", ["opennextjs-cloudflare", "build", "--skipNextBuild"], { stdio: "inherit", shell: process.platform === "win32" });
process.exit(r.status ?? 1);
