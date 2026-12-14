// OpenNext config for the Cloudflare build (pnpm cf:build). Local dev doesn't use it.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

const config = {
  // Nothing in Normy revalidates, so prerendered pages are served straight from static assets.
  ...defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache }),
  // Webpack: Turbopack's production build can't resolve its Google Fonts loader on some
  // setups (seen on an NTFS drive with a hoisted node_modules).
  buildCommand: "next build --webpack",
};

export default config;
