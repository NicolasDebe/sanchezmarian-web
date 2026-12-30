import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // El upload de fotos de campañas va por server action (máx. 5MB por foto).
      bodySizeLimit: "8mb",
    },
  },
  images: {
    // Next 16 exige declarar las calidades permitidas. 75 = default del resto
    // del sitio; 90 = imágenes hero (mejor nitidez en el LCP).
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ncokwdodsvrmkoimvdwg.supabase.co",
      },
    ],
  },
  async redirects() {
    // Direcciones anteriores → nuevas (cambio de nombres del 30/12/2026). NO
    // borrar: son enlaces que ya se compartieron por mail, WhatsApp y prensa.
    // permanent: true → 308 (redirect permanente, equivalente SEO al 301 y
    // recomendado por Next porque preserva el método de la request).
    // `/:path+` abarca lo que cuelga de cada página: cada comunicado y cada
    // artículo lleva a su propia dirección nueva. El listado va aparte porque
    // con `/:path*` Vercel le agrega una barra al final y redirige dos veces.
    return [
      { source: "/sobre-marian", destination: "/detras-de-la-estrategia", permanent: true },
      { source: "/mis-valores", destination: "/detras-de-la-estrategia", permanent: true },
      { source: "/casos-de-exito", destination: "/en-los-medios", permanent: true },
      { source: "/campanas", destination: "/sala-de-prensa", permanent: true },
      { source: "/campanas/:path+", destination: "/sala-de-prensa/:path+", permanent: true },
      { source: "/blog", destination: "/negocios-que-conectan", permanent: true },
      { source: "/blog/:path+", destination: "/negocios-que-conectan/:path+", permanent: true },
    ]
  },
};

export default nextConfig;
