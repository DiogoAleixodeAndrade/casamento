import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/presentes", "/rsvp", "/galeria", "/dress-code", "/privacidade"].map((p) => ({ url: `${env.siteUrl}${p}` }));
}
