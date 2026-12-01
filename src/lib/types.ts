export type ThemeColors = {
  ivory: string; cream: string; cafe: string; champagne: string; gold: string; olive: string; ink: string;
};
export type ThemeFonts = { display: string; serif: string; script: string; sans: string };

export type SiteConfig = {
  couple: { bride: string; groom: string; monogram: string; logoUrl: string };
  wedding: { date: string; dateLabel: string; city: string };
  hero: {
    kicker: string; phrase: string; photoUrl: string; photoMobileUrl: string;
    showCountdown: boolean; ctaRsvp: string; ctaGifts: string;
  };
  theme: { colors: ThemeColors; fonts: ThemeFonts };
  music: { enabled: boolean; url: string; title: string };
  contact: { whatsapp: string; email: string; instagram: string; phrase: string };
  venue: { name: string; address: string; mapsQuery: string; photos: string[]; parking: string; notes: string[] };
  dressCode: {
    style: string; intro: string; women: string; men: string;
    suggestedColors: string[]; menColors: string[]; avoid: string; avoidColors: string[];
    womenImages: string[]; menImages: string[];
  };
  rsvp: { deadline: string; intro: string; messageYes: string; messageNo: string };
  gifts: { intro: string; thanks: string };
  seo: { title: string; description: string; ogImage: string; siteUrl: string };
  privacy: { text: string; indexable: boolean };
  maintenance: { enabled: boolean; message: string };
  footer: { phrase: string };
};

export type Section = {
  key: string; menu_label: string; title: string; subtitle: string; body: string;
  visible: boolean; in_menu: boolean; sort_order: number;
};

export type EventRow = {
  id: string; kind: string; title: string; starts_at: string | null; ends_at: string | null;
  venue_name: string; address: string; maps_query: string; description: string; photos: string[];
  visible: boolean; sort_order: number;
};

export type TimelineItem = {
  id: string; happened_on: string | null; date_label: string; title: string; body: string;
  photo_url: string | null; visible: boolean; sort_order: number;
};

export type Palette = { id: string; name: string; hex: string; reference_images: string[]; visible: boolean; sort_order: number };

export type Couple = {
  id: string; slug: string; godfather_name: string; godmother_name: string; photo_url: string | null;
  short_message: string; palette_id: string | null; dress_color_name: string; dress_hex: string; tie_hex: string | null;
  visibility: "public" | "link"; access_token?: string; published: boolean; sort_order: number;
};

export type ScheduleItem = { time: string; title: string };
export type Manual = {
  id: string; couple_id: string; personal_message: string; dress_guidelines: string; dress_length: string;
  dress_reference_images: string[]; suit_color: string; suit_guidelines: string; shirt: string; shoes: string;
  accessories: string; arrival_time: string; schedule: ScheduleItem[]; rehearsal: string; recommendations: string;
};

export type GiftCategory = { id: string; name: string; slug: string; sort_order: number };
export type Gift = {
  id: string; category_id: string | null; name: string; description: string; image_url: string | null;
  price_cents: number; quantity: number | null; sold: number; featured: boolean; visible: boolean;
  available: boolean; infinitepay_link: string | null; sort_order: number;
};

export type Album = { id: string; title: string; slug: string; description: string; visible: boolean; sort_order: number };
export type Photo = {
  id: string; album_id: string | null; url: string; caption: string; width: number | null; height: number | null;
  visible: boolean; sort_order: number;
};
export type Message = { id: string; author: string; body: string; status: string; created_at: string };
export type Faq = { id: string; category: string; question: string; answer: string; visible: boolean; sort_order: number };

export type Order = {
  id: string; code: string; public_token: string; buyer_name: string; buyer_email: string | null;
  buyer_phone: string | null; message: string; anonymous: boolean; method: "pix" | "card";
  status: "pending" | "paid" | "cancelled"; total_cents: number; fee_cents: number; net_cents: number;
  transaction_id: string | null; pix_payload: string | null; guest_reported_at: string | null;
  paid_at: string | null; created_at: string; admin_notes: string;
};
export type OrderItem = {
  id: string; order_id: string; gift_id: string | null; name: string; unit_price_cents: number;
  quantity: number; is_custom: boolean;
};

export type GuestGroup = {
  id: string; name: string; code: string; token: string; max_people: number; children_allowed: boolean;
  phone: string | null; notes: string; message: string; responded_at: string | null; created_at: string;
};
export type Guest = {
  id: string; group_id: string; name: string; is_primary: boolean; is_companion: boolean; is_child: boolean;
  attending: boolean | null; dietary: string; notes: string; responded_at: string | null; sort_order: number;
};

export type PaymentSettings = {
  id: number; pix_enabled: boolean; pix_key: string | null; pix_key_type: string | null;
  pix_receiver_name: string | null; pix_receiver_city: string | null; pix_instructions: string | null;
  card_enabled: boolean; infinitepay_handle: string | null; infinitepay_generic_link: string | null;
  card_instructions: string | null; card_fee_percent: number; order_expiration_hours: number;
};
