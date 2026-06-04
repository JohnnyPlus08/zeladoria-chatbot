import { createClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";

export type StatusChamado = "aberto" | "em_andamento" | "resolvido";

export type CategoriaProblema =
  | "buraco"
  | "poste_apagado"
  | "vazamento"
  | "lixo_acumulado"
  | "arvore_caida"
  | "outro";

export type ChamadoResumo = {
  id: string;
  protocolo: string;
  nome: string;
  telefone: string;
  email?: string;
  descricao: string;
  categoria: CategoriaProblema;
  imagem_url?: string;
  latitude?: number;
  longitude?: number;
  localizacao_texto?: string;
  status: StatusChamado;
  created_at: string;
  updated_at: string;
};

type NovoChamado = {
  nome: string;
  telefone: string;
  email?: string;
  descricao: string;
  categoria: CategoriaProblema;
  imagem?: File | null;
  latitude?: number;
  longitude?: number;
  localizacao_texto?: string;
};

const CATEGORIAS: Record<CategoriaProblema, string> = {
  buraco: "Buraco na rua",
  poste_apagado: "Poste de luz apagado",
  vazamento: "Vazamento de água",
  lixo_acumulado: "Lixo acumulado",
  arvore_caida: "Árvore caída",
  outro: "Outro problema",
};

const STATUS_LABELS: Record<StatusChamado, string> = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  resolvido: "Resolvido",
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseConfigurado =
  Boolean(supabaseUrl && serviceKey) &&
  !supabaseUrl?.includes("sua-url") &&
  !serviceKey?.includes("sua-chave");

const store = globalThis as typeof globalThis & {
  __zelacityChamados?: ChamadoResumo[];
};

if (!store.__zelacityChamados) {
  store.__zelacityChamados = [];
}

function getSupabaseAdmin() {
  if (!supabaseConfigurado || !supabaseUrl || !serviceKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function getNomeCategoria(categoria: CategoriaProblema) {
  return CATEGORIAS[categoria] ?? CATEGORIAS.outro;
}

export function gerarProtocolo() {
  const data = new Date();
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  const sufixo = Math.random().toString(36).slice(2, 7).toUpperCase();

  return `ZC-${ano}${mes}${dia}-${sufixo}`;
}

function mapearNumero(valor: unknown) {
  if (typeof valor === "number") return valor;
  if (typeof valor === "string" && valor.trim()) return Number(valor);
  return undefined;
}

function mapearChamado(row: Record<string, unknown>): ChamadoResumo {
  const usuario = (row.usuario ?? row.usuarios ?? {}) as Record<string, unknown>;

  return {
    id: String(row.id),
    protocolo: String(row.protocolo),
    nome: String(usuario.nome ?? row.nome ?? ""),
    telefone: String(usuario.telefone ?? row.telefone ?? ""),
    email: usuario.email ? String(usuario.email) : undefined,
    descricao: String(row.descricao),
    categoria: (row.categoria as CategoriaProblema) ?? "outro",
    imagem_url: row.imagem_url ? String(row.imagem_url) : undefined,
    latitude: mapearNumero(row.latitude),
    longitude: mapearNumero(row.longitude),
    localizacao_texto: row.localizacao_texto ? String(row.localizacao_texto) : undefined,
    status: (row.status as StatusChamado) ?? "aberto",
    created_at: String(row.created_at),
    updated_at: String(row.updated_at ?? row.created_at),
  };
}

async function fileToDataUrl(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return `data:${file.type};base64,${buffer.toString("base64")}`;
}

export async function listarChamados(): Promise<ChamadoResumo[]> {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return [...(store.__zelacityChamados ?? [])].sort(
      (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
    );
  }

  const { data, error } = await supabase
    .from("chamados")
    .select("*, usuario:usuarios(nome, telefone, email)")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => mapearChamado(row));
}

export async function criarChamado(input: NovoChamado) {
  const protocolo = gerarProtocolo();
  const agora = new Date().toISOString();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const chamado: ChamadoResumo = {
      id: uuidv4(),
      protocolo,
      nome: input.nome,
      telefone: input.telefone,
      email: input.email || undefined,
      descricao: input.descricao,
      categoria: input.categoria,
      imagem_url: input.imagem ? await fileToDataUrl(input.imagem) : undefined,
      latitude: input.latitude,
      longitude: input.longitude,
      localizacao_texto: input.localizacao_texto,
      status: "aberto",
      created_at: agora,
      updated_at: agora,
    };

    store.__zelacityChamados = [chamado, ...(store.__zelacityChamados ?? [])];
    return chamado;
  }

  const { data: usuario, error: usuarioError } = await supabase
    .from("usuarios")
    .insert({
      nome: input.nome,
      telefone: input.telefone,
      email: input.email || null,
    })
    .select("id, nome, telefone, email")
    .single();

  if (usuarioError) {
    throw new Error(usuarioError.message);
  }

  let imagemUrl: string | undefined;

  if (input.imagem) {
    const ext = input.imagem.name.split(".").pop() || "jpg";
    const path = `${protocolo}/${uuidv4()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("chamados")
      .upload(path, input.imagem, {
        contentType: input.imagem.type,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: publicUrl } = supabase.storage.from("chamados").getPublicUrl(path);
    imagemUrl = publicUrl.publicUrl;
  }

  const { data: chamado, error: chamadoError } = await supabase
    .from("chamados")
    .insert({
      protocolo,
      usuario_id: usuario.id,
      descricao: input.descricao,
      categoria: input.categoria,
      imagem_url: imagemUrl ?? null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      localizacao_texto: input.localizacao_texto ?? null,
      status: "aberto",
    })
    .select("*, usuario:usuarios(nome, telefone, email)")
    .single();

  if (chamadoError) {
    throw new Error(chamadoError.message);
  }

  return mapearChamado(chamado);
}

export async function atualizarStatus(id: string, status: StatusChamado) {
  const supabase = getSupabaseAdmin();
  const agora = new Date().toISOString();

  if (!supabase) {
    const chamados = store.__zelacityChamados ?? [];
    const chamado = chamados.find((item) => item.id === id);

    if (!chamado) {
      throw new Error("Chamado não encontrado.");
    }

    chamado.status = status;
    chamado.updated_at = agora;
    await tentarNotificarStatus(chamado);
    return chamado;
  }

  const { data, error } = await supabase
    .from("chamados")
    .update({ status, updated_at: agora })
    .eq("id", id)
    .select("*, usuario:usuarios(nome, telefone, email)")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const chamado = mapearChamado(data);
  await tentarNotificarStatus(chamado);
  return chamado;
}

export async function excluirChamado(id: string) {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const chamados = store.__zelacityChamados ?? [];
    const existe = chamados.some((item) => item.id === id);

    if (!existe) {
      throw new Error("Chamado não encontrado.");
    }

    store.__zelacityChamados = chamados.filter((item) => item.id !== id);
    return;
  }

  const { error } = await supabase.from("chamados").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

async function tentarNotificarStatus(chamado: ChamadoResumo) {
  try {
    await notificarStatus(chamado);
  } catch (error) {
    console.warn(
      error instanceof Error
        ? `Falha ao enviar notificação do chamado ${chamado.protocolo}: ${error.message}`
        : `Falha ao enviar notificação do chamado ${chamado.protocolo}.`,
    );
  }
}

async function notificarStatus(chamado: ChamadoResumo) {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.info(
      `[notificação-demo] ${chamado.telefone}: O chamado ${chamado.protocolo} foi atualizado para ${STATUS_LABELS[chamado.status]}.`,
    );
    return;
  }

  const twilio = (await import("twilio")).default;
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  const from = process.env.TWILIO_WHATSAPP_FROM;
  const to = formatarWhatsApp(chamado.telefone);

  if (!from) {
    console.warn("TWILIO_WHATSAPP_FROM não configurado. Notificação não enviada.");
    return;
  }

  if (!to) {
    console.warn(`Telefone inválido para WhatsApp: ${chamado.telefone}`);
    return;
  }

  await client.messages.create({
    from: formatarRemetenteWhatsApp(from),
    to,
    body: `Zela Diadema: seu chamado ${chamado.protocolo} agora está com status "${STATUS_LABELS[chamado.status]}".`,
  });
}

function formatarWhatsApp(telefone: string) {
  const digitos = telefone.replace(/\D/g, "");

  if (digitos.length < 10) {
    return "";
  }

  const comPais = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `whatsapp:+${comPais}`;
}

function formatarRemetenteWhatsApp(valor: string) {
  const primeiroNumero = valor.match(/(?:whatsapp:)?\+?\d{10,15}/)?.[0];
  const numero = primeiroNumero ?? valor.trim().split(/\s+/)[0] ?? "";

  return numero.startsWith("whatsapp:") ? numero : `whatsapp:${numero}`;
}
