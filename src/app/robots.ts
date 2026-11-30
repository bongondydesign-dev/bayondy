import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api/",
        "/mes-formations",
        "/ht/mes-formations",
        "/catalogue",
        "/ht/catalogue",
        "/profil",
        "/ht/profil",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
