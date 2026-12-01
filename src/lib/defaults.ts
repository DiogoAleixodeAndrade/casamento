import type { SiteConfig } from "./types";

/** Valores de segurança usados apenas quando um campo ainda não existe no banco. */
export const DEFAULT_CONFIG: SiteConfig = {
  couple: { bride: "Débora", groom: "Diogo", monogram: "D&D", logoUrl: "" },
  wedding: { date: "2027-11-20T16:00:00-03:00", dateLabel: "20 de novembro de 2027", city: "Rio de Janeiro" },
  hero: {
    kicker: "Nosso grande dia", phrase: "", photoUrl: "/demo/hero-cortejo.jpg", photoMobileUrl: "/demo/casal-retrato.jpg",
    showCountdown: true, ctaRsvp: "Confirmar presença", ctaGifts: "Lista de presentes",
  },
  theme: {
    colors: { ivory: "#FBF8F2", cream: "#F3ECE1", cafe: "#4A3428", champagne: "#D9C4A5", gold: "#A88A55", olive: "#7C8466", ink: "#2E241E" },
    fonts: { display: "Cormorant Garamond", serif: "Cormorant Garamond", script: "Pinyon Script", sans: "Jost" },
  },
  music: { enabled: false, url: "", title: "" },
  contact: { whatsapp: "", email: "", instagram: "", phrase: "" },
  venue: { name: "", address: "", mapsQuery: "", photos: [], parking: "", notes: [] },
  dressCode: {
    style: "", intro: "", women: "", men: "", suggestedColors: [], menColors: [], avoid: "", avoidColors: [],
    womenImages: [], menImages: [],
  },
  rsvp: { deadline: "", intro: "", messageYes: "", messageNo: "" },
  gifts: { intro: "", thanks: "" },
  seo: { title: "Débora & Diogo", description: "", ogImage: "", siteUrl: "" },
  privacy: { text: "", indexable: true },
  maintenance: { enabled: false, message: "" },
  footer: { phrase: "" },
};

export function mergeConfig(raw: unknown): SiteConfig {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(DEFAULT_CONFIG)) {
    const s = src[k];
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const inner = { ...(v as object), ...(s && typeof s === "object" ? (s as object) : {}) } as Record<string, unknown>;
      if (k === "theme") {
        const st = (s ?? {}) as { colors?: object; fonts?: object };
        inner.colors = { ...DEFAULT_CONFIG.theme.colors, ...(st.colors ?? {}) };
        inner.fonts = { ...DEFAULT_CONFIG.theme.fonts, ...(st.fonts ?? {}) };
      }
      out[k] = inner;
    } else out[k] = s ?? v;
  }
  return out as SiteConfig;
}

export const FONT_OPTIONS = {
  display: ["Cormorant Garamond", "Playfair Display", "Cormorant", "Bodoni Moda", "Libre Caslon Display", "Marcellus"],
  serif: ["Cormorant Garamond", "EB Garamond", "Lora", "Libre Baskerville", "Crimson Pro"],
  script: ["Pinyon Script", "Great Vibes", "Parisienne", "Allura", "Alex Brush", "Italianno"],
  sans: ["Jost", "Montserrat", "Lato", "Raleway", "Nunito Sans"],
};
