import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: the whole site is plain HTML/CSS/JS and can be hosted anywhere
  // (Vercel, Netlify, Cloudflare Pages, GitHub Pages). Images are pre-optimized
  // by scripts/prepare_images.py, so Next's runtime optimizer is not needed.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
