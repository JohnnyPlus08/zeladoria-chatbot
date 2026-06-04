import Link from "next/link";
import BrandMark from "@/components/BrandMark";

export default function SiteFooter() {
  return (
    <footer className="border-t border-sky-100 bg-white text-slate-700">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <BrandMark />
          <p className="mt-3 max-w-sm text-sm leading-6">
            Plataforma demonstrativa de zeladoria urbana com atendimento digital, protocolo e acompanhamento.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-950">Atendimento</p>
          <p className="mt-2 text-sm leading-6">Rua Almirante Barroso, 111</p>
          <p className="text-sm leading-6">Centro - Diadema - SP</p>
          <p className="text-sm leading-6">Telefone: (11) 4057-7700</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-950">Navegação</p>
          <div className="mt-2 flex flex-col gap-2 text-sm">
            <Link href="/chatbot" className="hover:text-sky-700">
              Registrar chamado
            </Link>
            <Link href="/login" className="hover:text-sky-700">
              Login
            </Link>
            <Link href="/morador" className="hover:text-sky-700">
              Painel do morador
            </Link>
            <Link href="/documentacao" className="hover:text-sky-700">
              Documentação
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-sky-100 px-4 py-3 text-center text-xs text-slate-500">
        Zela Diadema - cidade cuidada, chamado acompanhado.
      </div>
    </footer>
  );
}
