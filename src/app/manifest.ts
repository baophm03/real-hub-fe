import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "RealHub - Nền tảng mua bán bất động sản",
    short_name: "RealHub",
    description: "Hệ thống mua bán quản lý bất động sản cho đa người dùng",
    lang: "vi",
    dir: "ltr",
    start_url: "/vi",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#F1F2EC",
    theme_color: "#FFFFFF",
    categories: ["business", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Bất động sản", short_name: "Listings", url: "/vi/listings", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Dự án", short_name: "Dự án", url: "/vi/projects", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
    ],
  };
}
