import type { NextConfig } from "next";

const securityHeaders = [
  // Empêche le sniff de type MIME
  { key: "X-Content-Type-Options", value: "nosniff" },

  // Contrôle du referer
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },

  // Limite les APIs navigateur
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },

  // Empêche l’embed en iframe (anti clickjacking)
  { key: "X-Frame-Options", value: "DENY" },

  // Petit durcissement cross-origin
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },

  // HSTS (active seulement si tu es bien en HTTPS en prod)
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
];

/**
 * CSP (OPTIONNEL)
 */
// const csp = [
//   "default-src 'self'",
//   "base-uri 'self'",
//   "frame-ancestors 'none'",
//   "object-src 'none'",
//   "img-src 'self' data: https:",
//   "font-src 'self' data:",
//   "style-src 'self' 'unsafe-inline'",
//   "script-src 'self' 'unsafe-inline'",
//   "connect-src 'self' https: wss:",
// ].join("; ");

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...securityHeaders,
          // { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
