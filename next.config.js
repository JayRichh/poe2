const crypto = require("crypto");

const VERCEL_APP_HOST = "(?:.+\\.)?vercel\\.app";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: ".next",
  output: "standalone",
  trailingSlash: false,
  poweredByHeader: false,
  // Render metadata in <head> for every user agent. By default Next streams it into <body>
  // for clients it does not list as bots, and Lighthouse then finds no meta description.
  htmlLimitedBots: /.*/,
  compress: true,
  // Fail the build on TypeScript or ESLint errors (CI gate enforces correctness).
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
    reactRemoveProperties: process.env.NODE_ENV === "production",
  },
  async redirects() {
    return [
      {
        source: "/index",
        destination: "/",
        permanent: true,
      },
      {
        source: "/builds/:path*",
        has: [
          {
            type: "query",
            key: "path",
            value: "(?!^$)",
          },
        ],
        destination: "/build-planner/:path*",
        permanent: true,
      },
      {
        source: "/rss",
        destination: "/feed.xml",
        permanent: true,
      },
      {
        source: "/dps-calc",
        destination: "/calculators/dps",
        permanent: true,
      },
      {
        source: "/currency-calc",
        destination: "/calculators/currency",
        permanent: true,
      },
      {
        source: "/speed-calc",
        destination: "/calculators/speed",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "jcumrdfiiuggbwuqcrer.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "github.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "pathofexile2.wiki.fextralife.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "web.poecdn.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.poe2db.tw",
        port: "",
        pathname: "/**",
      },
    ],
    formats: ["image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [320, 480, 640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    dangerouslyAllowSVG: true,
  },
  experimental: {
    // `optimizeCss` was removed: it pulls in the deprecated `critters` package.
    // Not worth a new (beasties) dependency for this site's CSS surface.
    optimizePackageImports: [
      "lucide-react",
      "@uiw/react-md-editor",
      "framer-motion",
    ],
    serverActions: {
      bodySizeLimit: "2mb",
    },
    turbo: {
      moduleIdStrategy: "deterministic",
      resolveExtensions: [".tsx", ".ts", ".jsx", ".js", ".json", ".mdx"],
      resolveAlias: {
        // Add any module aliases if needed
      },
    },
  },
  webpack: (config, { isServer, dev }) => {
    if (!isServer && !dev) {
      config.optimization.splitChunks = {
        chunks: "all",
        minSize: 20000,
        maxSize: 20000,
        cacheGroups: {
          default: false,
          vendors: false,
          framework: {
            chunks: "all",
            name: "framework",
            test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            priority: 40,
            enforce: true,
            reuseExistingChunk: true,
          },
          commons: {
            name: "commons",
            chunks: "all",
            minChunks: 2,
            priority: 20,
            reuseExistingChunk: true,
          },
          lib: {
            test(module) {
              return (
                module.size() > 20000 &&
                /node_modules[/\\]/.test(module.identifier()) &&
                !/node_modules[/\\](@nivo|framer-motion|@uiw)/.test(module.identifier())
              );
            },
            name(module) {
              const hash = crypto.createHash("sha1");
              hash.update(module.identifier());
              return `lib-${hash.digest("hex").substring(0, 8)}`;
            },
            priority: 30,
            minChunks: 1,
            reuseExistingChunk: true,
          },
          nivo: {
            test: /[\\/]node_modules[\\/](@nivo)[\\/]/,
            name: "nivo-charts",
            chunks: "async",
            priority: 35,
            enforce: true,
          },
          framerMotion: {
            test: /[\\/]node_modules[\\/](framer-motion)[\\/]/,
            name: "framer-motion",
            chunks: "async",
            priority: 35,
            enforce: true,
          },
          mdEditor: {
            test: /[\\/]node_modules[\\/](@uiw)[\\/]/,
            name: "md-editor",
            chunks: "async",
            priority: 35,
            enforce: true,
          },
        },
      };
    }
    return config;
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Strong HSTS (2y + preload) — Lighthouse "strong HSTS policy".
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Clickjacking + origin isolation (Lighthouse Best Practices: XFO/CSP, COOP).
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self'; frame-src 'self' https://vercel.live/ https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep2.adtrafficquality.google; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'none'; object-src 'none';",
          },
        ],
      },
      // Keep Vercel preview and deployment hosts out of search results.
      // Next anchors `has` values (^...$) and matches the bare hostname.
      {
        source: "/:path*",
        has: [{ type: "host", value: VERCEL_APP_HOST }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/data/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, must-revalidate" },
        ],
      },
      {
        source: "/:path((?!data/).*\\.(?:png|webp|jpg|jpeg|gif|svg|ico|woff2))",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000" },
        ],
      },
    ];
  }
};

module.exports = nextConfig;
