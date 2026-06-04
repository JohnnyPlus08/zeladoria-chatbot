import Link from "next/link";
import BrandMark from "@/components/BrandMark";

const atalhos = [
  { href: "/chatbot", label: "Registrar chamado", description: "Abrir o atendimento digital." },
  { href: "/login", label: "Entrar no painel", description: "Acessar morador ou administração." },
  { href: "/documentacao", label: "Ver documentação", description: "Entender o fluxo do projeto." },
];

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--brand-ink)] text-white">
      <div className="absolute inset-0 city-grid opacity-70" aria-hidden="true" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <BrandMark light />
        <Link
          href="/"
          className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-cyan-50 transition hover:bg-white/10"
        >
          Início
        </Link>
      </header>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-92px)] max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-[1fr_420px]">
        <div>
          <p className="inline-flex rounded-lg border border-cyan-200/25 bg-white/10 px-3 py-1 text-sm font-semibold text-cyan-50">
            Rota não encontrada
          </p>
          <h1 className="mt-5 max-w-3xl text-5xl font-black leading-none md:text-7xl">
            Este chamado caiu em uma rua sem placa.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-cyan-50/85">
            O endereço que você tentou abrir não existe aqui. Mas a central está online e pronta para te levar de
            volta ao caminho certo.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="rounded-lg bg-[var(--brand-sun)] px-5 py-3 text-center font-bold text-slate-950 shadow-lg shadow-amber-400/20 transition hover:bg-amber-300"
            >
              Voltar para o site
            </Link>
            <Link
              href="/chatbot"
              className="rounded-lg border border-white/20 px-5 py-3 text-center font-bold text-white transition hover:bg-white/10"
            >
              Abrir chatbot
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[420px]" aria-hidden="true">
          <div className="absolute inset-4 rounded-lg border border-cyan-200/20 bg-white/8 shadow-2xl shadow-cyan-950/40" />
          <div className="absolute left-[13%] top-[19%] h-[62%] w-3 rounded-full bg-cyan-200/35" />
          <div className="absolute left-[31%] top-[10%] h-[78%] w-3 rounded-full bg-cyan-200/25" />
          <div className="absolute left-[50%] top-[16%] h-[68%] w-3 rounded-full bg-cyan-200/35" />
          <div className="absolute left-[69%] top-[8%] h-[80%] w-3 rounded-full bg-cyan-200/25" />
          <div className="absolute left-[7%] top-[30%] h-3 w-[78%] rounded-full bg-cyan-200/30" />
          <div className="absolute left-[14%] top-[51%] h-3 w-[72%] rounded-full bg-cyan-200/25" />
          <div className="absolute left-[9%] top-[71%] h-3 w-[82%] rounded-full bg-cyan-200/30" />
          <div className="absolute left-1/2 top-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--brand-coral)] text-6xl font-black text-white shadow-2xl shadow-rose-500/30">
            404
          </div>
          <div className="absolute bottom-7 right-8 rounded-lg bg-white px-4 py-3 text-sm font-bold text-slate-950 shadow-xl">
            Recalculando rota...
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto grid max-w-6xl gap-3 px-4 pb-10 md:grid-cols-3">
        {atalhos.map((atalho) => (
          <Link
            key={atalho.href}
            href={atalho.href}
            className="rounded-lg border border-white/12 bg-white/8 p-4 transition hover:-translate-y-0.5 hover:bg-white/12"
          >
            <span className="block text-sm font-bold text-white">{atalho.label}</span>
            <span className="mt-1 block text-sm text-cyan-50/75">{atalho.description}</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
