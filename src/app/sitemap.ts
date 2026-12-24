import type { MetadataRoute } from "next";
import { CONCEPT_PROJECTS, INSIGHT_ARTICLES, SERVICE_DIVISIONS } from "@/config/homepage";
import { getSiteUrl, INDEXABLE_LOCALES } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    "/",
    "/about",
    "/services",
    "/packages",
    "/brief",
    "/work",
    "/growth",
    "/insights",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
  ];

  const serviceRoutes = SERVICE_DIVISIONS.map((s) => `/services/${s.slug}`);
  const workRoutes = CONCEPT_PROJECTS.map((w) => `/work/${w.slug}`);
  const insightRoutes = INSIGHT_ARTICLES.map((a) => `/insights/${a.slug}`);

  return [...staticRoutes, ...serviceRoutes, ...workRoutes, ...insightRoutes].map(
    (route) => {
      const cleanPath = route === "/" ? "" : route;
      const languages: Record<string, string> = {};
      for (const loc of INDEXABLE_LOCALES) {
        languages[loc] =
          loc === "en" ? `${baseUrl}${cleanPath || "/"}` : `${baseUrl}/${loc}${cleanPath}`;
      }

      return {
        url: `${baseUrl}${cleanPath || "/"}`,
        lastModified: now,
        changeFrequency: route === "/" ? "weekly" : "monthly",
        priority: route === "/" ? 1 : route === "/packages" || route === "/services" ? 0.9 : 0.7,
        alternates: { languages },
      };
    }
  );
}
