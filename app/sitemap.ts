import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.haddir.net";
const pageSize = 1000;

export const revalidate = 3600;

type PublishedEvent = {
  id: string;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.warn("Sitemap: Supabase public configuration is missing.");
    return entries;
  }

  try {
    for (let offset = 0; ; offset += pageSize) {
      const query = new URLSearchParams({
        select: "id",
        status: "eq.published",
        order: "id.asc",
        limit: String(pageSize),
        offset: String(offset),
      });
      const response = await fetch(
        `${supabaseUrl}/rest/v1/events?${query.toString()}`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          next: { revalidate },
        }
      );

      if (!response.ok) {
        throw new Error(`Supabase returned HTTP ${response.status}`);
      }

      const events = (await response.json()) as PublishedEvent[];
      for (const event of events) {
        entries.push({
          url: `${siteUrl}/?event=${encodeURIComponent(event.id)}`,
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }

      if (events.length < pageSize) break;
    }
  } catch (error) {
    console.error("Sitemap: could not load published events.", error);
  }

  return entries;
}
