import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="eyebrow">Página não encontrada</p>
      <h1 className="mt-4 text-5xl text-cafe">Este caminho não leva ao altar</h1>
      <p className="mt-6 max-w-md font-serif text-xl text-ink/70">O link pode ter expirado ou ser exclusivo. Confira com os noivos.</p>
      <Link href="/" className="btn-line mt-10">Voltar ao início</Link>
    </div>
  );
}
