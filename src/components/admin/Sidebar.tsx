"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Palette, BookHeart, CalendarDays, Users2, UserRoundCheck, Gift, Wallet, Images, MessageSquareHeart,
  HelpCircle, FolderOpen, Settings, LogOut, Menu, X, ExternalLink,
} from "lucide-react";
import { createBrowser } from "@/lib/supabase/browser";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/site", label: "Site & aparência", icon: Palette },
  { href: "/admin/historia", label: "Nossa história", icon: BookHeart },
  { href: "/admin/eventos", label: "Cerimônia & recepção", icon: CalendarDays },
  { href: "/admin/padrinhos", label: "Padrinhos", icon: Users2 },
  { href: "/admin/convidados", label: "Convidados & RSVP", icon: UserRoundCheck },
  { href: "/admin/presentes", label: "Presentes", icon: Gift },
  { href: "/admin/financeiro", label: "Financeiro", icon: Wallet },
  { href: "/admin/galeria", label: "Galeria", icon: Images },
  { href: "/admin/recados", label: "Recados", icon: MessageSquareHeart },
  { href: "/admin/faq", label: "Perguntas frequentes", icon: HelpCircle },
  { href: "/admin/midia", label: "Biblioteca de mídia", icon: FolderOpen },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export function Sidebar({ email, pendingMessages }: { email: string; pendingMessages: number }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex h-full flex-col">
      <div className="px-5 py-6">
        <p className="font-script text-4xl leading-none text-ivory">D&amp;D Studio</p>
        <p className="mt-1 text-[0.6rem] uppercase tracking-[0.28em] text-champagne/70">Painel dos noivos</p>
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${active ? "bg-ivory/10 text-ivory" : "text-ivory/65 hover:bg-ivory/5 hover:text-ivory"}`}>
                <Icon size={16} strokeWidth={1.5} />
                <span className="flex-1">{label}</span>
                {href === "/admin/recados" && pendingMessages > 0 && <span className="rounded-full bg-gold px-1.5 text-[0.65rem] text-ink">{pendingMessages}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-ivory/10 p-3 text-sm">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-ivory/65 hover:text-ivory"><ExternalLink size={16} /> Ver site</a>
        <button onClick={async () => { await createBrowser().auth.signOut(); router.replace("/admin/login"); router.refresh(); }}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-ivory/65 hover:text-ivory"><LogOut size={16} /> Sair</button>
        <p className="truncate px-3 pt-1 text-[0.7rem] text-ivory/40">{email}</p>
      </div>
    </nav>
  );
  return (
    <>
      <div className="no-print sticky top-0 z-40 flex items-center justify-between bg-cafe px-4 py-3 lg:hidden">
        <p className="font-script text-2xl text-ivory">D&amp;D Studio</p>
        <button onClick={() => setOpen(true)} className="text-ivory" aria-label="Abrir menu"><Menu /></button>
      </div>
      <aside className="no-print fixed inset-y-0 left-0 hidden w-64 bg-cafe lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-cafe">
            <button className="absolute right-3 top-6 text-ivory" onClick={() => setOpen(false)} aria-label="Fechar"><X /></button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
