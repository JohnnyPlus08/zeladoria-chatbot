import type { ChamadoResumo, StatusChamado } from "@/lib/data";

const STORAGE_KEY = "zelacity.diadema.chamados";

function isBrowser() {
  return typeof window !== "undefined";
}

export function lerChamadosDemo() {
  if (!isBrowser()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChamadoResumo[]) : [];
  } catch {
    return [];
  }
}

export function salvarChamadoDemo(chamado: ChamadoResumo) {
  if (!isBrowser()) return;

  const chamados = lerChamadosDemo();
  const semDuplicado = chamados.filter((item) => item.id !== chamado.id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([chamado, ...semDuplicado]));
}

export function mesclarChamadosDemo(chamadosApi: ChamadoResumo[]) {
  const chamadosDemo = lerChamadosDemo();
  const idsApi = new Set(chamadosApi.map((chamado) => chamado.id));
  const somenteDemo = chamadosDemo.filter((chamado) => !idsApi.has(chamado.id));

  return [...chamadosApi, ...somenteDemo].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );
}

export function atualizarStatusDemo(id: string, status: StatusChamado) {
  if (!isBrowser()) return null;

  const chamados = lerChamadosDemo();
  const atualizado = chamados.find((chamado) => chamado.id === id);

  if (!atualizado) return null;

  atualizado.status = status;
  atualizado.updated_at = new Date().toISOString();
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(chamados.map((chamado) => (chamado.id === id ? atualizado : chamado))),
  );

  return atualizado;
}

export function excluirChamadoDemo(id: string) {
  if (!isBrowser()) return false;

  const chamados = lerChamadosDemo();
  const existe = chamados.some((chamado) => chamado.id === id);

  if (!existe) return false;

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(chamados.filter((chamado) => chamado.id !== id)));
  return true;
}
