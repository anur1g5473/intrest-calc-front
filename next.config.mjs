/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    // Proxy browser calls to backend so NEXT_PUBLIC_API_URL can be "/api".
    // This avoids CORS issues and also works when testing on phone/LAN.
    const target = process.env.API_PROXY_TARGET || "http://localhost:5000";

    // In production, only rewrite if explicitly configured.
    if (process.env.NODE_ENV === "production" && !process.env.API_PROXY_TARGET) {
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${target}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
