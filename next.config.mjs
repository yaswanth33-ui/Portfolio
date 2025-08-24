/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true, // Enable SWC-based minification for faster builds
  images: {
    domains: [], // Add domains if external images are used
  },
  experimental: {
    optimizeCss: true, // Optimize CSS for production
  },
};

export default nextConfig;
