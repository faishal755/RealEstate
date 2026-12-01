import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXTAUTH_URL || "https://real-estate-phi-sable.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/properties", "/properties/*", "/ai-hub", "/about", "/contact"],
        disallow: ["/api/", "/dashboard", "/dashboard/*", "/properties/new"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
