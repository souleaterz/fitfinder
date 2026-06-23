/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Comparison pages are server-rendered for SEO. We keep client JS minimal.
  images: {
    // Brand logos are referenced by absolute URL in the seed data. Allow any
    // HTTPS host here for convenience during development; tighten this list to
    // the specific CDNs you actually use before going to production.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
