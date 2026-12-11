import type { NextConfig } from "next";

// Static pages can't carry per-request nonces, so Next's inline bootstrap scripts need 'unsafe-inline'.
// Dev additionally needs 'unsafe-eval' for React Refresh.
const csp = (connect: string) =>
  [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://res.cloudinary.com",
    "font-src 'self'",
    `connect-src 'self'${connect}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp("") },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { loader: "custom", loaderFile: "./src/lib/cloudinary-loader.ts" },
  // On Windows, Next hands Turbopack loaderFile with backslashes and it silently isn't applied.
  turbopack: {
    resolveAlias: { "next/dist/shared/lib/image-loader": "./src/lib/cloudinary-loader.ts" },
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/:path*", headers: securityHeaders },
      // Later entries override earlier ones for the same key: only the admin may talk to the upload API.
      {
        source: "/admin/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp(" https://api.cloudinary.com") },
          ...noindex,
        ],
      },
      { source: "/api/admin/:path*", headers: noindex },
    ];
  },
};

export default nextConfig;
