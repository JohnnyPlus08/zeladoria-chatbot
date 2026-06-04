"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ChamadoResumo, StatusChamado } from "@/lib/data";
import { mesclarChamadosDemo } from "@/lib/demoStorage";

const statusLabels: Record<StatusChamado, string> = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  resolvido: "Resolvido",
};

const statusClasses: Record<StatusChamado, string> = {
  aberto: "bg-amber-50 text-amber-700 border-amber-200",
  em_andamento: "bg-blue-50 text-blue-700 border-blue-200",
  resolvido: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function normalizarTelefone(texto: string) {
  return texto.replace(/\D/g, "");
}

function normalizarTexto(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function MoradorPanel() {
  const router = useRouter();
  const [chamados, setChamados] = useState<ChamadoResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [nomeMorador, setNomeMorador] = useState("");
  const [telefoneMorador, setTelefoneMorador] = useState("");
  const [nomeEdicao, setNomeEdicao] = useState("");
  const [telefoneEdicao, setTelefoneEdicao] = useState("");
  const [autenticado, setAutenticado] = useState<boolean | null>(null);

  const chamadosDoMorador = useMemo(() => {
    const nome = normalizarTexto(nomeMorador);
    const telefone = normalizarTelefone(telefoneMorador);

    return chamados.filter((chamado) => {
      const nomeChamado = normalizarTexto(chamado.nome);
      const telefoneChamado = normalizarTelefone(chamado.telefone);
      const confereNome = nome.length >= 3 && nomeChamado.includes(nome);
      const confereTelefone = telefone.length >= 10 && telefoneChamado.includes(telefone);

      return confereNome && confereTelefone;
    });
  }, [chamados, nomeMorador, telefoneMorador]);

  const resumo = useMemo(
    () => ({
      total: chamadosDoMorador.length,
      aberto: chamadosDoMorador.filter((chamado) => chamado.status === "aberto").length,
      em_andamento: chamadosDoMorador.filter((chamado) => chamado.status === "em_andamento").length,
      resolvido: chamadosDoMorador.filter((chamado) => chamado.status === "resolvido").length,
    }),
    [chamadosDoMorador],
  );

  useEffect(() => {
    if (autenticado === null) {
      const timeoutId = window.setTimeout(() => {
        const nome = window.localStorage.getItem("zelacity.morador.nome") ?? "";
        const telefone = window.localStorage.getItem("zelacity.morador.telefone") ?? "";

        setNomeMorador(nome);
        setTelefoneMorador(telefone);
        setNomeEdicao(nome);
        setTelefoneEdicao(telefone);
        setAutenticado(window.localStorage.getItem("zelacity.morador.auth") === "true");
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }

    if (!autenticado || !nomeMorador || !telefoneMorador) {
      router.replace("/login");
      return;
    }

    let ativo = true;

    async function carregarChamados() {
      try {
        const params = new URLSearchParams({
          nome: nomeMorador,
          telefone: telefoneMorador,
        });
        const response = await fetch(`/api/chamados?${params.toString()}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Erro ao carregar chamados.");
        }

        if (ativo) {
          setChamados(mesclarChamadosDemo(data.chamados ?? []));
        }
      } catch (error) {
        if (ativo) {
          setErro(error instanceof Error ? error.message : "Erro ao carregar chamados.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarChamados();

    return () => {
      ativo = false;
    };
  }, [autenticado, nomeMorador, telefoneMorador, router]);

  function salvarDadosMorador(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nome = nomeEdicao.trim();
    const telefone = telefoneEdicao.trim();

    if (!nome || normalizarTelefone(telefone).length < 10) {
      setMensagem("");
      setErro("Informe nome e celular com DDD.");
      return;
    }

    window.localStorage.setItem("zelacity.morador.nome", nome);
    window.localStorage.setItem("zelacity.morador.telefone", telefone);
    window.localStorage.setItem("zelacity.morador.identificador", `${nome} ${telefone}`);
    setNomeMorador(nome);
    setTelefoneMorador(telefone);
    setErro("");
    setMensagem("Dados atualizados. A lista foi filtrada com as novas informações.");
  }

  function sair() {
    window.localStorage.removeItem("zelacity.morador.auth");
    window.localStorage.removeItem("zelacity.morador.identificador");
    window.localStorage.removeItem("zelacity.morador.nome");
    window.localStorage.removeItem("zelacity.morador.telefone");
    router.push("/login");
  }

  return (
    <main className="min-h-screen bg-sky-50 text-slate-950">
      <header className="border-b border-sky-100 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-700 text-sm font-bold text-white">
              ZD
            </span>
            <span>
              <span className="block text-base font-semibold">Painel do Morador</span>
              <span className="block text-xs text-slate-500">Gerenciamento de chamados</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Voltar
            </Link>
            <Link href="/chatbot" className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800">
              Novo chamado
            </Link>
            <button
              type="button"
              onClick={sair}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-6">
        {erro && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</div>}
        {mensagem && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{mensagem}</div>}

        <div className="mb-4 grid gap-3 md:grid-cols-4">
          {[
            ["Total", resumo.total],
            ["Aberto", resumo.aberto],
            ["Em andamento", resumo.em_andamento],
            ["Resolvido", resumo.resolvido],
          ].map(([label, valor]) => (
            <div key={label} className="rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">{label}</p>
              <strong className="mt-2 block text-2xl">{valor}</strong>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="space-y-4">
            <section className="rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
              <h1 className="text-lg font-semibold">Meus dados</h1>
              <p className="mt-1 text-sm text-slate-600">Atualize seus dados para localizar os chamados vinculados a você.</p>

              <form onSubmit={salvarDadosMorador} className="mt-4 space-y-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Nome</span>
                  <input
                    value={nomeEdicao}
                    onChange={(event) => setNomeEdicao(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Celular</span>
                  <input
                    value={telefoneEdicao}
                    onChange={(event) => setTelefoneEdicao(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
                >
                  Salvar dados
                </button>
              </form>
            </section>

            <section className="rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
              <h2 className="font-semibold">Acesso atual</h2>
              <p className="mt-2 text-sm text-slate-600">
                <strong>Nome:</strong> {nomeMorador}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                <strong>Celular:</strong> {telefoneMorador}
              </p>
            </section>
          </aside>

          <section>
            <div className="mb-4 rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-semibold">Meus chamados</h2>
              <p className="mt-1 text-sm text-slate-600">
                Exibindo chamados de <strong>{nomeMorador}</strong>, celular <strong>{telefoneMorador}</strong>.
              </p>
            </div>

            <div className="space-y-3">
              {carregando ? (
                <div className="rounded-lg border border-sky-100 bg-white p-4 text-sm text-slate-500">Carregando chamados...</div>
              ) : chamadosDoMorador.length === 0 ? (
                <div className="rounded-lg border border-sky-100 bg-white p-4 text-sm text-slate-500">
                  Nenhum chamado encontrado para este morador. Use o mesmo nome e celular informados no cadastro do chamado.
                </div>
              ) : (
                chamadosDoMorador.map((chamado) => (
                  <article key={chamado.id} className="rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs uppercase text-slate-500">Protocolo</p>
                        <h3 className="text-lg font-semibold">{chamado.protocolo}</h3>
                      </div>
                      <span className={`w-fit rounded-full border px-3 py-1 text-xs font-medium ${statusClasses[chamado.status]}`}>
                        {statusLabels[chamado.status]}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-700">{chamado.descricao}</p>
                    <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                      <p>
                        <strong>Data:</strong> {new Date(chamado.created_at).toLocaleDateString("pt-BR")}
                      </p>
                      <p>
                        <strong>Localização:</strong> {chamado.localizacao_texto || "Não informada"}
                      </p>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
