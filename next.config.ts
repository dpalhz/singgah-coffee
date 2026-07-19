import type { NextConfig } from "next";

const trustedTunnelHosts =
  process.env.TRUSTED_TUNNEL_HOSTS?.split(",")
    .map((host) => host.trim())
    .filter(Boolean) ?? [];

const nextConfig: NextConfig = {
  allowedDevOrigins: trustedTunnelHosts,
  serverExternalPackages: ["pdfkit"],
  experimental: {
    serverActions: {
      allowedOrigins: trustedTunnelHosts,
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
