import { ToastProvider } from "@/components/admin/ui";

export const metadata = { title: "D&D Studio", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Pinyon+Script&family=Jost:wght@300;400;500&display=swap" />
      <ToastProvider>
        <div className="min-h-screen bg-[#F7F3EC] font-sans text-ink" style={{ fontWeight: 400 }}>{children}</div>
      </ToastProvider>
    </>
  );
}
