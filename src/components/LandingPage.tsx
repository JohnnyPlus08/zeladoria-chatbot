"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import BrandMark from "@/components/BrandMark";
import SiteFooter from "@/components/SiteFooter";

const problemas = ["Buracos", "Postes apagados", "Vazamentos", "Lixo acumulado", "Árvores caídas"];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[var(--brand-ink)] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--brand-ink)]/92 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <BrandMark light />
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/documentacao" className="rounded-lg px-3 py-2 text-sky-100 hover:bg-white/10 hover:text-white">
              Documentação
            </Link>
            <Link href="/login" className="rounded-lg px-3 py-2 text-sky-100 hover:bg-white/10 hover:text-white">
              Login
            </Link>
            <Link
              href="/chatbot"
              className="rounded-lg bg-[var(--brand-sun)] px-4 py-2 font-semibold text-slate-950 hover:bg-amber-300"
            >
              Abrir chatbot
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 city-grid" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(39,194,138,0.28),transparent_32%)]" />
        <div className="relative mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl items-center gap-10 px-4 py-12 lg:grid-cols-[1fr_520px]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="mb-4 inline-flex rounded-lg border border-white/25 bg-white/10 px-3 py-1 text-sm font-medium text-sky-50">
              Prefeitura de Diadema - serviços urbanos
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
              Zeladoria urbana com atendimento digital
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-sky-100">
              Registre buracos, iluminação apagada, vazamentos, lixo acumulado e árvores caídas com protocolo,
              foto e geolocalização.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/chatbot"
                className="rounded-lg bg-[var(--brand-sun)] px-5 py-3 text-center font-semibold text-slate-950 hover:bg-amber-300"
              >
                Registrar problema
              </Link>
              <Link
                href="/documentacao"
                className="rounded-lg border border-white/25 px-5 py-3 text-center font-semibold text-white hover:bg-white/10"
              >
                Ver documentação
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="rounded-lg border border-white/10 bg-white p-4 text-slate-950 shadow-2xl shadow-cyan-950/30"
          >
            <div className="mb-4 flex items-center justify-between border-b border-sky-100 pb-3">
              <div>
                <p className="text-sm font-semibold">Atendimento Zela Diadema</p>
                <p className="text-xs text-sky-700">Online agora</p>
              </div>
              <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
                Protocolo automático
              </span>
            </div>
            <div className="space-y-3">
              <div className="max-w-[85%] rounded-lg bg-sky-50 p-3 text-sm">
                Olá! Vou te ajudar a abrir um chamado. Qual é seu nome?
              </div>
              <div className="ml-auto max-w-[80%] rounded-lg bg-sky-700 p-3 text-sm text-white">Ana Souza</div>
              <div className="max-w-[90%] rounded-lg bg-sky-50 p-3 text-sm">
                Descreva o problema urbano com detalhes.
              </div>
              <div className="ml-auto max-w-[88%] rounded-lg bg-sky-700 p-3 text-sm text-white">
                Tem um vazamento de água na Rua das Flores, perto da escola.
              </div>
              <div className="rounded-lg border border-sky-100 bg-sky-50 p-3">
                <p className="text-xs uppercase text-sky-700">Classificação</p>
                <p className="mt-1 text-sm font-semibold">Vazamento de água</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="brand-surface text-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="text-2xl font-semibold">Problemas atendidos</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
            {problemas.map((problema) => (
              <div
                key={problema}
                className="rounded-lg border border-sky-100 bg-white p-4 text-sm font-medium text-sky-950 shadow-sm"
              >
                {problema}
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
