// OpenNext adapter config for Cloudflare Workers (https://opennext.js.org/cloudflare)
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache bucket is needed: the Hebcal and zmanim.now data are cached in memory
// by the server code (see lib/hebcal.ts and lib/zmanim-now.ts).
export default defineCloudflareConfig({});
