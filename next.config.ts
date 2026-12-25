import type { NextConfig } from "next";

// On Cloudflare Workers Builds the Worker is made from Next.js' standalone output (see scripts/cloudflare-postbuild.mjs)
const onCloudflare = Boolean(process.env.WORKERS_CI || process.env.OPENNEXT_CLOUDFLARE);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(onCloudflare ? { output: "standalone" as const } : {}),
  images: {
    // Images are served as-is (already sized in /public/assets) so the site runs on any host,
    // including Cloudflare Workers, without an image-optimization service.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "vumbnail.com" },
    ],
  },
  async headers() {
    return [
      {
        // Long cache for heavy media in /public/assets (swap the file name to bust the cache)
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;

// Lets `next dev` read Cloudflare bindings when the adapter is installed (no effect elsewhere)
if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev()).catch(() => {});
}
