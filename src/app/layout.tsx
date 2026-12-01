import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getSite } from "@/lib/data";
import { env, isConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  if (!isConfigured()) return { title: "Configuração pendente" };
  const { config } = await getSite();
  const base = config.seo.siteUrl || env.siteUrl;
  const title = config.seo.title || `${config.couple.bride} & ${config.couple.groom}`;
  return {
    metadataBase: new URL(base),
    title: { default: title, template: `%s · ${config.couple.bride} & ${config.couple.groom}` },
    description: config.seo.description,
    robots: config.privacy.indexable ? undefined : { index: false, follow: false },
    openGraph: {
      title, description: config.seo.description, type: "website", locale: "pt_BR",
      images: config.seo.ogImage ? [{ url: config.seo.ogImage, width: 1200, height: 630 }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description: config.seo.description },
  };
}

export const viewport: Viewport = { themeColor: "#FBF8F2", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
