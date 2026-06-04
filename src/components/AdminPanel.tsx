"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ChamadoResumo, StatusChamado } from "@/lib/data";
import { atualizarStatusDemo, excluirChamadoDemo, mesclarChamadosDemo } from "@/lib/demoStorage";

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

const statusBarClasses: Record<StatusChamado, string> = {
  aberto: "bg-amber-400",
  em_andamento: "bg-blue-500",
  resolvido: "bg-emerald-500",
};

const categoriaLabels: Record<string, string> = {
  buraco: "Buraco na rua",
  poste_apagado: "Poste apagado",
  vazamento: "Vazamento de água",
  lixo_acumulado: "Lixo acumulado",
  arvore_caida: "Árvore caída",
  outro: "Outro problema",
};

function normalizarBusca(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function AdminPanel() {
  const router = useRouter();
  const [chamados, setChamados] = useState<ChamadoResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusChamado | "todos">("todos");
  const [selecionado, setSelecionado] = useState<ChamadoResumo | null>(null);
  const [atualizandoId, setAtualizandoId] = useState("");
  const [excluindoId, setExcluindoId] = useState("");
  const [autenticado, setAutenticado] = useState<boolean | null>(null);

  const chamadosFiltrados = useMemo(() => {
    const termo = normalizarBusca(busca.trim());
    const inicio = dataInicio ? new Date(`${dataInicio}T00:00:00`).getTime() : null;
    const fim = dataFim ? new Date(`${dataFim}T23:59:59`).getTime() : null;

    return chamados.filter((chamado) => {
      const passaStatus = statusFiltro === "todos" || chamado.status === statusFiltro;
      const criadoEm = Date.parse(chamado.created_at);
      const passaDataInicio = inicio === null || criadoEm >= inicio;
      const passaDataFim = fim === null || criadoEm <= fim;

      if (!passaStatus) return false;
      if (!passaDataInicio || !passaDataFim) return false;
      if (!termo) return true;

      const textoBusca = [
        chamado.protocolo,
        chamado.nome,
        chamado.telefone,
        chamado.email,
        chamado.descricao,
        categoriaLabels[chamado.categoria] ?? chamado.categoria,
        statusLabels[chamado.status] ?? chamado.status,
        chamado.localizacao_texto,
      ]
        .filter(Boolean)
        .join(" ");

      return normalizarBusca(textoBusca).includes(termo);
    });
  }, [busca, chamados, dataFim, dataInicio, statusFiltro]);

  const contadores = useMemo(
    () => ({
      aberto: chamados.filter((chamado) => chamado.status === "aberto").length,
      em_andamento: chamados.filter((chamado) => chamado.status === "em_andamento").length,
      resolvido: chamados.filter((chamado) => chamado.status === "resolvido").length,
    }),
    [chamados],
  );

  const estatisticas = useMemo(() => {
    const totalFiltrado = chamadosFiltrados.length;
    const status = (["aberto", "em_andamento", "resolvido"] as StatusChamado[]).map((item) => {
      const total = chamadosFiltrados.filter((chamado) => chamado.status === item).length;

      return {
        chave: item,
        label: statusLabels[item],
        total,
        percentual: totalFiltrado ? Math.round((total / totalFiltrado) * 100) : 0,
      };
    });

    const categorias = Object.entries(
      chamadosFiltrados.reduce<Record<string, number>>((acc, chamado) => {
        acc[chamado.categoria] = (acc[chamado.categoria] ?? 0) + 1;
        return acc;
      }, {}),
    )
      .map(([categoria, total]) => ({
        categoria,
        label: categoriaLabels[categoria] ?? categoria,
        total,
      }))
      .sort((a, b) => b.total - a.total);

    const maiorCategoria = Math.max(1, ...categorias.map((categoria) => categoria.total));
    const hoje = new Date();
    const ultimosDias = Array.from({ length: 7 }, (_, index) => {
      const data = new Date(hoje);
      data.setHours(0, 0, 0, 0);
      data.setDate(hoje.getDate() - (6 - index));

      const proximoDia = new Date(data);
      proximoDia.setDate(data.getDate() + 1);

      const total = chamadosFiltrados.filter((chamado) => {
        const criadoEm = new Date(chamado.created_at).getTime();
        return criadoEm >= data.getTime() && criadoEm < proximoDia.getTime();
      }).length;

      return {
        label: data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
        total,
      };
    });
    const maiorDia = Math.max(1, ...ultimosDias.map((dia) => dia.total));

    return { totalFiltrado, status, categorias, maiorCategoria, ultimosDias, maiorDia };
  }, [chamadosFiltrados]);

  async function alterarStatus(id: string, status: StatusChamado) {
    setAtualizandoId(id);
    setErro("");

    try {
      const response = await fetch("/api/chamados", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await response.json();

      if (!response.ok) {
        const chamadoDemo = atualizarStatusDemo(id, status);

        if (!chamadoDemo) {
          throw new Error(data.error || "Erro ao alterar status.");
        }

        setChamados((prev) => prev.map((chamado) => (chamado.id === id ? chamadoDemo : chamado)));
        setSelecionado((prev) => (prev?.id === id ? chamadoDemo : prev));
        return;
      }

      atualizarStatusDemo(id, status);
      setChamados((prev) => prev.map((chamado) => (chamado.id === id ? data.chamado : chamado)));
      setSelecionado((prev) => (prev?.id === id ? data.chamado : prev));
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao alterar status.");
    } finally {
      setAtualizandoId("");
    }
  }

  async function excluirChamado(id: string) {
    const chamado = chamados.find((item) => item.id === id);
    const confirmado = window.confirm(
      `Excluir o chamado ${chamado?.protocolo ?? ""}? Essa ação não pode ser desfeita.`,
    );

    if (!confirmado) return;

    setExcluindoId(id);
    setErro("");

    try {
      const response = await fetch("/api/chamados", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();

      if (!response.ok) {
        const excluiuDemo = excluirChamadoDemo(id);

        if (!excluiuDemo) {
          throw new Error(data.error || "Erro ao excluir chamado.");
        }
      }

      excluirChamadoDemo(id);
      setChamados((prev) => prev.filter((item) => item.id !== id));
      setSelecionado((prev) => (prev?.id === id ? null : prev));
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao excluir chamado.");
    } finally {
      setExcluindoId("");
    }
  }

  useEffect(() => {
    let ativo = true;

    if (autenticado === null) {
      const timeoutId = window.setTimeout(() => {
        void fetch("/api/auth/session")
          .then((response) => response.json())
          .then((data: { autenticado?: boolean }) => {
            if (ativo) {
              setAutenticado(Boolean(data.autenticado));
            }
          })
          .catch(() => {
            if (ativo) {
              setAutenticado(false);
            }
          });
      }, 0);

      return () => {
        ativo = false;
        window.clearTimeout(timeoutId);
      };
    }

    if (!autenticado) {
      router.replace("/login");
      return () => {
        ativo = false;
      };
    }

    async function carregarChamados() {
      try {
        const response = await fetch("/api/chamados");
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
  }, [autenticado, router]);

  async function sair() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  if (!autenticado) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-sky-950 text-white">
        <p className="text-sm text-sky-100">Verificando acesso...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-sky-50 text-slate-950">
      <header className="border-b border-sky-100 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-700 text-sm font-bold text-white">
              ZD
            </span>
            <span>
              <span className="block text-base font-semibold">Painel de Zeladoria</span>
              <span className="block text-xs text-slate-500">Gestão de chamados urbanos</span>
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

      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 grid gap-3 md:grid-cols-4">
          <button
            type="button"
            onClick={() => setStatusFiltro("todos")}
            className={`rounded-lg border bg-white p-4 text-left shadow-sm ${statusFiltro === "todos" ? "border-sky-700" : "border-sky-100"}`}
          >
            <span className="text-sm text-slate-500">Total</span>
            <strong className="mt-2 block text-2xl">{chamados.length}</strong>
          </button>
          {(["aberto", "em_andamento", "resolvido"] as StatusChamado[]).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFiltro(status)}
              className={`rounded-lg border bg-white p-4 text-left shadow-sm ${statusFiltro === status ? "border-sky-700" : "border-sky-100"}`}
            >
              <span className="text-sm text-slate-500">{statusLabels[status]}</span>
              <strong className="mt-2 block text-2xl">{contadores[status]}</strong>
            </button>
          ))}
        </div>

        <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_1.2fr_1fr]">
          <section className="rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Status dos chamados</h2>
                <p className="text-xs text-slate-500">{estatisticas.totalFiltrado} chamado(s) nos filtros atuais</p>
              </div>
            </div>
            <div className="mb-4 flex h-3 overflow-hidden rounded-full bg-slate-100">
              {estatisticas.status.map((item) => (
                <span
                  key={item.chave}
                  className={statusBarClasses[item.chave]}
                  style={{ width: `${item.percentual}%` }}
                />
              ))}
            </div>
            <div className="space-y-3">
              {estatisticas.status.map((item) => (
                <div key={item.chave}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className={`h-2.5 w-2.5 rounded-full ${statusBarClasses[item.chave]}`} />
                      {item.label}
                    </span>
                    <strong>{item.total}</strong>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${statusBarClasses[item.chave]}`} style={{ width: `${item.percentual}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Chamados por categoria</h2>
                <p className="text-xs text-slate-500">Ranking dos problemas mais registrados</p>
              </div>
            </div>
            {estatisticas.categorias.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-6 text-sm text-slate-500">Sem dados para os filtros atuais.</div>
            ) : (
              <div className="space-y-3">
                {estatisticas.categorias.slice(0, 6).map((item) => (
                  <div key={item.categoria}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                      <span className="truncate text-slate-700">{item.label}</span>
                      <strong>{item.total}</strong>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-sky-600"
                        style={{ width: `${Math.max(8, (item.total / estatisticas.maiorCategoria) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
            <div className="mb-4">
              <h2 className="text-base font-semibold">Últimos 7 dias</h2>
              <p className="text-xs text-slate-500">Chamados abertos por dia</p>
            </div>
            <div className="flex h-48 items-end gap-2 border-b border-slate-200 pb-2">
              {estatisticas.ultimosDias.map((dia) => (
                <div key={dia.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div className="flex h-32 w-full items-end justify-center">
                    <div
                      className="w-full max-w-8 rounded-t-md bg-emerald-500"
                      style={{ height: `${Math.max(8, (dia.total / estatisticas.maiorDia) * 100)}%` }}
                      title={`${dia.total} chamado(s) em ${dia.label}`}
                    />
                  </div>
                  <strong className="text-xs text-slate-700">{dia.total}</strong>
                  <span className="text-[11px] text-slate-500">{dia.label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mb-4 rounded-lg border border-sky-100 bg-white p-4 shadow-sm">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Buscar chamados</span>
            <div className="grid gap-2 lg:grid-cols-[1fr_180px_180px_auto]">
              <input
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Busque por protocolo, nome, telefone, categoria, status, descrição ou localização..."
                className="min-h-11 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">Data inicial</span>
                <input
                  type="date"
                  value={dataInicio}
                  onChange={(event) => setDataInicio(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">Data final</span>
                <input
                  type="date"
                  value={dataFim}
                  onChange={(event) => setDataFim(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
              </label>
              {(busca || dataInicio || dataFim) && (
                <button
                  type="button"
                  onClick={() => {
                    setBusca("");
                    setDataInicio("");
                    setDataFim("");
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Limpar
                </button>
              )}
            </div>
          </label>
          <p className="mt-2 text-xs text-slate-500">
            Mostrando {chamadosFiltrados.length} de {chamados.length} chamado(s).
          </p>
        </div>

        {erro && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</div>}

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="overflow-hidden rounded-lg border border-sky-100 bg-white shadow-sm">
            <div className="border-b border-sky-100 px-4 py-3">
              <h1 className="text-lg font-semibold">Chamados recebidos</h1>
            </div>

            {carregando ? (
              <div className="p-6 text-sm text-slate-500">Carregando chamados...</div>
            ) : chamadosFiltrados.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">Nenhum chamado encontrado para os filtros aplicados.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Protocolo</th>
                      <th className="px-4 py-3">Cidadão</th>
                      <th className="px-4 py-3">Categoria</th>
                      <th className="px-4 py-3">Criado em</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {chamadosFiltrados.map((chamado) => (
                      <tr key={chamado.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium">{chamado.protocolo}</td>
                        <td className="px-4 py-3">
                          <span className="block font-medium">{chamado.nome}</span>
                          <span className="text-xs text-slate-500">{chamado.telefone}</span>
                        </td>
                        <td className="px-4 py-3">{categoriaLabels[chamado.categoria] ?? chamado.categoria}</td>
                        <td className="px-4 py-3">{new Date(chamado.created_at).toLocaleDateString("pt-BR")}</td>
                        <td className="min-w-32 px-4 py-3">
                          <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[chamado.status]}`}>
                            {statusLabels[chamado.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelecionado(chamado)}
                            className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-white"
                          >
                            Ver detalhes
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <aside className="rounded-lg border border-sky-100 bg-white shadow-sm">
            <div className="border-b border-sky-100 px-4 py-3">
              <h2 className="text-base font-semibold">Detalhes</h2>
            </div>

            {!selecionado ? (
              <div className="p-4 text-sm text-slate-500">Selecione um chamado para visualizar dados, imagem e atualizar status.</div>
            ) : (
              <div className="space-y-4 p-4">
                <div>
                  <p className="text-xs uppercase text-slate-500">Protocolo</p>
                  <p className="font-semibold">{selecionado.protocolo}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-500">Descrição</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{selecionado.descricao}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs uppercase text-slate-500">Nome</p>
                    <p>{selecionado.nome}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-slate-500">Telefone</p>
                    <p>{selecionado.telefone}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase text-slate-500">Localização</p>
                  {selecionado.latitude !== undefined && selecionado.longitude !== undefined ? (
                    <a
                      href={`https://www.google.com/maps?q=${selecionado.latitude},${selecionado.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block text-sm font-medium text-sky-700 hover:text-sky-900"
                    >
                      {selecionado.localizacao_texto ?? "Endereço aproximado capturado pelo navegador"}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-slate-700">{selecionado.localizacao_texto || "Não informada"}</p>
                  )}
                </div>

                {selecionado.imagem_url ? (
                  <div>
                    <p className="mb-2 text-xs uppercase text-slate-500">Imagem enviada</p>
                    <div className="aspect-video overflow-hidden rounded-lg border border-slate-200">
                      <img
                        src={selecionado.imagem_url}
                        alt={`Imagem do chamado ${selecionado.protocolo}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-500">Sem imagem anexada.</div>
                )}

                <label className="block">
                  <span className="mb-2 block text-xs uppercase text-slate-500">Atualizar status</span>
                  <select
                    value={selecionado.status}
                    disabled={atualizandoId === selecionado.id || excluindoId === selecionado.id}
                    onChange={(event) => alterarStatus(selecionado.id, event.target.value as StatusChamado)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                  >
                    <option value="aberto">Aberto</option>
                    <option value="em_andamento">Em andamento</option>
                    <option value="resolvido">Resolvido</option>
                  </select>
                </label>

                <div className="rounded-lg border border-red-100 bg-red-50 p-3">
                  <p className="text-xs font-semibold uppercase text-red-700">Excluir chamado</p>
                  <p className="mt-1 text-xs leading-5 text-red-700">
                    Remove este chamado do painel administrativo e do banco de dados.
                  </p>
                  <button
                    type="button"
                    disabled={excluindoId === selecionado.id || atualizandoId === selecionado.id}
                    onClick={() => excluirChamado(selecionado.id)}
                    className="mt-3 w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {excluindoId === selecionado.id ? "Excluindo..." : "Excluir chamado"}
                  </button>
                </div>

                <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                  Ao alterar o status, a API dispara notificação via WhatsApp quando Twilio estiver configurado. Em modo demo, a notificação aparece no log do servidor.
                </p>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
