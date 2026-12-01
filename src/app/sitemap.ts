import { MetadataRoute } from "next";
import connectDb from "@/lib/db";
import Property from "@/models/property.model";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXTAUTH_URL || "https://real-estate-phi-sable.vercel.app";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/properties`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/ai-hub`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  try {
    await connectDb();
    const properties = await Property.find({})
      .select("_id updatedAt")
      .limit(100)
      .lean();

    const propertyRoutes: MetadataRoute.Sitemap = properties.map((prop) => ({
      url: `${siteUrl}/properties/${prop._id}`,
      lastModified: prop.updatedAt ? new Date(prop.updatedAt) : new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...propertyRoutes];
  } catch (error) {
    console.error("Failed to generate dynamic property sitemap:", error);
    return staticRoutes;
  }
}
