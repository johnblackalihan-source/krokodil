import type { NextConfig } from "next";

/**
 * Базовый путь нужен только при сборке для GitHub Pages
 * (сайт открывается по адресу …github.io/krokodil/):
 *
 *   NEXT_PUBLIC_BASE_PATH=/krokodil npm run build
 *
 * Локально (npm run dev) путь не задаётся.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH;

const nextConfig: NextConfig = {
  devIndicators: false,
  // cacheComponents и partialPrefetching не поддерживаются
  // при статическом экспорте (output: "export") и не нужны
  // чисто клиентскому приложению.
  output: "export",
  basePath,
  images: { unoptimized: true },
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
