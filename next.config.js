/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },

  // Workaround for a Windows build-time SyntaxError triggered by SWC minification
  // of template literals in some dependencies (e.g. @radix-ui/react-progress).
  swcMinify: false,
};

module.exports = nextConfig;
