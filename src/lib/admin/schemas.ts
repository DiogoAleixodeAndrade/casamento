import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor HEX inválida (ex.: #CD9699)");
const url = z.string().trim().max(1000);
const urlList = z.array(url).max(60).default([]);
const nullableUrl = url.nullable().optional().transform((v) => (v ? v : null));
const iso = z.string().trim().nullable().optional().transform((v) => (v ? v : null));
const order = z.number().int().default(0);
const text = (max = 4000) => z.string().max(max).default("");

/** Esquemas por tabela: definem exatamente as colunas que o painel pode gravar. */
export const TABLE_SCHEMAS = {
  timeline_items: z.object({
    happened_on: iso, date_label: text(80), title: z.string().trim().min(1, "Título obrigatório").max(160), body: text(),
    photo_url: nullableUrl, visible: z.boolean().default(true), sort_order: order,
  }),
  events: z.object({
    kind: z.string().max(40).default("ceremony"), title: z.string().trim().min(1).max(120), starts_at: iso, ends_at: iso,
    venue_name: text(160), address: text(400), maps_query: text(400), description: text(), photos: urlList,
    visible: z.boolean().default(true), sort_order: order,
  }),
  palettes: z.object({
    name: z.string().trim().min(1).max(60), hex, reference_images: urlList, visible: z.boolean().default(true), sort_order: order,
  }),
  godparent_couples: z.object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hífens"),
    godfather_name: text(120), godmother_name: text(120), photo_url: nullableUrl, short_message: text(400),
    palette_id: z.string().uuid().nullable().optional().transform((v) => v || null), dress_color_name: text(60), dress_hex: hex,
    tie_hex: hex.nullable().optional().or(z.literal("")).transform((v) => v || null),
    visibility: z.enum(["public", "link"]), published: z.boolean().default(true), sort_order: order,
  }),
  manuals: z.object({
    couple_id: z.string().uuid(), personal_message: text(), dress_guidelines: text(), dress_length: text(200),
    dress_reference_images: urlList, suit_color: text(200), suit_guidelines: text(), shirt: text(300), shoes: text(300),
    accessories: text(600), arrival_time: text(40),
    schedule: z.array(z.object({ time: z.string().max(20), title: z.string().max(160) })).max(40).default([]),
    rehearsal: text(), recommendations: text(),
  }),
  gift_categories: z.object({ name: z.string().trim().min(1).max(60), slug: z.string().regex(/^[a-z0-9-]+$/), sort_order: order }),
  gifts: z.object({
    category_id: z.string().uuid().nullable().optional().transform((v) => v || null),
    name: z.string().trim().min(1, "Nome obrigatório").max(160), description: text(1000), image_url: nullableUrl,
    price_cents: z.number().int().min(100, "Preço mínimo R$ 1,00").max(100_000_000),
    quantity: z.number().int().min(0).nullable().optional().transform((v) => (v === undefined ? null : v)),
    featured: z.boolean().default(false), visible: z.boolean().default(true), available: z.boolean().default(true),
    infinitepay_link: z.string().trim().max(500).nullable().optional()
      .refine((v) => !v || /^https:\/\//.test(v), "O link deve começar com https://").transform((v) => v || null),
    sort_order: order,
  }),
  albums: z.object({ title: z.string().trim().min(1).max(120), slug: z.string().regex(/^[a-z0-9-]+$/), description: text(600), visible: z.boolean().default(true), sort_order: order }),
  photos: z.object({
    album_id: z.string().uuid().nullable().optional().transform((v) => v || null), url: url.min(1), caption: text(300),
    width: z.number().int().nullable().optional(), height: z.number().int().nullable().optional(),
    visible: z.boolean().default(true), sort_order: order,
  }),
  faqs: z.object({
    category: z.string().trim().max(60).default("Geral"), question: z.string().trim().min(1).max(300), answer: z.string().trim().min(1).max(3000),
    visible: z.boolean().default(true), sort_order: order,
  }),
  messages: z.object({ author: z.string().trim().min(2).max(80), body: z.string().trim().min(2).max(1200), status: z.enum(["pending", "approved", "hidden"]) }),
  sections: z.object({
    key: z.string(), menu_label: z.string().max(40), title: text(160), subtitle: text(160), body: text(),
    visible: z.boolean(), in_menu: z.boolean(), sort_order: order,
  }),
  guest_groups: z.object({
    name: z.string().trim().min(1, "Nome do convite obrigatório").max(160),
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,12}$/, "Código: 4 a 12 letras/números"),
    max_people: z.number().int().min(1).max(30), children_allowed: z.boolean().default(false),
    phone: z.string().trim().max(30).nullable().optional().transform((v) => v || null), notes: text(1000),
  }),
  guests: z.object({
    group_id: z.string().uuid(), name: text(120), is_primary: z.boolean().default(false), is_companion: z.boolean().default(false),
    is_child: z.boolean().default(false), attending: z.boolean().nullable().optional().transform((v) => (v === undefined ? null : v)),
    dietary: text(200), notes: text(500), sort_order: order,
  }),
} as const;

export type TableName = keyof typeof TABLE_SCHEMAS;
export const isTable = (t: string): t is TableName => t in TABLE_SCHEMAS;
