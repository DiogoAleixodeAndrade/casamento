import { Gift as GiftIcon } from "lucide-react";
import type { Gift } from "@/lib/types";
import { brl } from "@/lib/format";

export function GiftImage({ gift, className = "" }: { gift: Pick<Gift, "image_url" | "name">; className?: string }) {
  return gift.image_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={gift.image_url} alt={gift.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div className={`flex h-full w-full flex-col items-center justify-center bg-cream text-gold ${className}`}>
      <GiftIcon strokeWidth={0.8} size={40} />
      <span className="mt-3 px-6 text-center font-script text-2xl text-cafe/70">{gift.name}</span>
    </div>
  );
}

export function giftRemaining(g: Gift) {
  return g.quantity == null ? null : Math.max(0, g.quantity - g.sold);
}

export function GiftTeaserCard({ gift }: { gift: Gift }) {
  return (
    <div className="group">
      <div className="aspect-[4/5] overflow-hidden"><GiftImage gift={gift} className="transition-transform duration-[1.4s] group-hover:scale-105" /></div>
      <h3 className="mt-5 font-display text-2xl text-cafe">{gift.name}</h3>
      <p className="mt-1 font-sans text-sm tracking-wider text-gold">{brl(gift.price_cents)}</p>
    </div>
  );
}
